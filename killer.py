import MetaTrader5 as mt5
import pandas as pd
import time
import requests
from datetime import datetime

# ============ Configuration ============
SYMBOL = "XAUUSDm"               
LOT_SIZE = 0.01                  
TP_USD = 10.00                   # Target $10 profit
SL_USD = 5.00                    # Initial Stop Loss $5 
MAGIC = 20241208

# --- TELEGRAM SETTINGS ---
TELEGRAM_TOKEN = "9068398742:AAHZuC4zuSJ1wz4fyZxojKgn66OpRSkl3mA"      
TELEGRAM_CHAT_ID = "6418702038"         

# ============ Connect MT5 ============
if not mt5.initialize():
    print(f"MT5 initialization failed: {mt5.last_error()}")
    quit()

print("⚡ KILLER BOT STARTED. Locking $0.50 at $2.00 profit.")

def send_telegram_message(message):
    if TELEGRAM_TOKEN != "":
        url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage"
        payload = {"chat_id": TELEGRAM_CHAT_ID, "text": message, "parse_mode": "HTML"}
        try:
            requests.post(url, json=payload, timeout=5)
        except Exception as e:
            print(f"Telegram Error: {e}")

def get_data():
    rates = mt5.copy_rates_from_pos(SYMBOL, mt5.TIMEFRAME_M1, 0, 100)
    if rates is None or len(rates) < 50:
        return None
    return pd.DataFrame(rates)

def add_indicators(df):
    df['sma20'] = df['close'].rolling(window=20).mean()
    df['std'] = df['close'].rolling(window=20).std()
    df['upper_bb'] = df['sma20'] + (df['std'] * 1.8) 
    df['lower_bb'] = df['sma20'] - (df['std'] * 1.8) 
    
    delta = df['close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['rsi'] = 100 - (100 / (1 + rs))
    return df

def check_signal(df):
    candle = df.iloc[-2] 
    
    if (candle['low'] <= candle['lower_bb'] and 
        candle['rsi'] < 35 and 
        candle['close'] > candle['open']):
        return "BUY"

    if (candle['high'] >= candle['upper_bb'] and 
        candle['rsi'] > 65 and 
        candle['close'] < candle['open']):
        return "SELL"

    return None

def execute_trade(direction, price):
    if direction == "BUY":
        sl = price - SL_USD
        tp = price + TP_USD
        order_type = mt5.ORDER_TYPE_BUY
    else:
        sl = price + SL_USD
        tp = price - TP_USD
        order_type = mt5.ORDER_TYPE_SELL

    request = {
        "action": mt5.TRADE_ACTION_DEAL,
        "symbol": SYMBOL,
        "volume": LOT_SIZE,
        "type": order_type,
        "price": price,
        "sl": sl,
        "tp": tp,
        "magic": MAGIC,
        "comment": f"Bollinger_{direction}",
        "type_time": mt5.ORDER_TIME_GTC,
        "type_filling": mt5.ORDER_FILLING_IOC,
    }
    
    result = mt5.order_send(request)
    if result.retcode != mt5.TRADE_RETCODE_DONE:
        print(f"Order failed: {result.comment}")
        return False
        
    print(f"🚀 {direction} ENTERED! | Entry: {price:.2f} | SL: {sl:.2f} (-$5) | TP: {tp:.2f} (+$10)")
    
    alert_msg = (
        f"🚀 <b>{direction} TRADE OPENED</b>\n"
        f"Symbol: {SYMBOL}\n"
        f"Entry: {price:.2f}\n"
        f"SL: {sl:.2f} (-$5)\n"
        f"TP: {tp:.2f} (+$10)"
    )
    send_telegram_message(alert_msg)
    return True

# ============ Main Loop ============
last_open_position_count = 0

while True:
    try:
        positions = mt5.positions_get(symbol=SYMBOL)
        current_open_count = len(positions) if positions else 0
        
        # --- TELEGRAM CLOSE ALERT ---
        if last_open_position_count > 0 and current_open_count == 0:
            time.sleep(1) 
            from_time = datetime.now().timestamp() - 120
            to_time = datetime.now().timestamp()
            deals = mt5.history_deals_get(from_time, to_time, group=SYMBOL)
            
            trade_profit = 0.0
            if deals:
                for deal in deals:
                    if deal.magic == MAGIC:
                        trade_profit += deal.profit
                        
            account_info = mt5.account_info()
            
            if trade_profit > 0:
                result_msg = f"🏁 <b>TRADE WON! +${trade_profit:.2f}</b>"
            elif trade_profit < 0:
                result_msg = f"🏁 <b>TRADE LOST! -${abs(trade_profit):.2f}</b>"
            else:
                result_msg = f"🏁 <b>TRADE CLOSED AT BREAKEVEN ($0.00)</b>"
                
            full_msg = (
                f"{result_msg}\n"
                f"Current Balance: ${account_info.balance:.2f}"
            )
            send_telegram_message(full_msg)
            print(f"🏁 Trade closed. Result: ${trade_profit:.2f}. Telegram sent.")
            
        last_open_position_count = current_open_count

        if positions and len(positions) > 0:
            for pos in positions:
                profit = pos.profit
                tick = mt5.symbol_info_tick(SYMBOL)
                symbol_info = mt5.symbol_info(SYMBOL)
                stop_level = symbol_info.trade_stops_level * symbol_info.point
                
                # --- SMART TRAILING LOGIC ---
                if pos.type == mt5.ORDER_TYPE_BUY:
                    current_price = tick.bid
                    
                    # 1. Lock in $0.50 if profit >= $2.00
                    if 2.00 <= profit < 5.00:
                        secured_sl = pos.price_open + 0.50
                        if pos.sl < secured_sl:
                            if (current_price - secured_sl) > stop_level:
                                mt5.order_send({"action": mt5.TRADE_ACTION_SLTP, "symbol": SYMBOL, "position": pos.ticket, "sl": secured_sl, "tp": pos.tp})
                                print(f"🛡️ Profit ${profit:.2f}: SL locked at +$0.50 (${secured_sl:.2f})")
                    
                    # 2. Trail by $1.50 if profit >= $5.00
                    elif profit >= 5.00:
                        new_sl = current_price - 1.50
                        if new_sl > pos.sl and (current_price - new_sl) > stop_level:
                            mt5.order_send({"action": mt5.TRADE_ACTION_SLTP, "symbol": SYMBOL, "position": pos.ticket, "sl": new_sl, "tp": pos.tp})
                            print(f"📈 Profit ${profit:.2f}: SL trailed to ${new_sl:.2f}")

                elif pos.type == mt5.ORDER_TYPE_SELL:
                    current_price = tick.ask
                    
                    # 1. Lock in $0.50 if profit >= $2.00
                    if 2.00 <= profit < 5.00:
                        secured_sl = pos.price_open - 0.50
                        if pos.sl > secured_sl or pos.sl == 0:
                            if (secured_sl - current_price) > stop_level:
                                mt5.order_send({"action": mt5.TRADE_ACTION_SLTP, "symbol": SYMBOL, "position": pos.ticket, "sl": secured_sl, "tp": pos.tp})
                                print(f"🛡️ Profit ${profit:.2f}: SL locked at +$0.50 (${secured_sl:.2f})")
                    
                    # 2. Trail by $1.50 if profit >= $5.00
                    elif profit >= 5.00:
                        new_sl = current_price + 1.50
                        if (new_sl < pos.sl or pos.sl == 0) and (new_sl - current_price) > stop_level:
                            mt5.order_send({"action": mt5.TRADE_ACTION_SLTP, "symbol": SYMBOL, "position": pos.ticket, "sl": new_sl, "tp": pos.tp})
                            print(f"📉 Profit ${profit:.2f}: SL trailed to ${new_sl:.2f}")

            time.sleep(1) 
            continue

        df = get_data()
        if df is None:
            time.sleep(2)
            continue

        df = add_indicators(df)
        signal = check_signal(df)
        
        if signal:
            tick = mt5.symbol_info_tick(SYMBOL)
            price = tick.ask if signal == "BUY" else tick.bid
            print(f"✅ {signal} Setup detected on M1.")
            execute_trade(signal, price)

        time.sleep(1)

    except KeyboardInterrupt:
        print("Bot stopped manually.")
        break
    except Exception as e:
        print(f"Error: {e}")
        time.sleep(2)

mt5.shutdown()