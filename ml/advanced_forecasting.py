import pandas as pd
import numpy as np
import os

def advanced_forecasting():
    print("Running advanced forecasting Python ML model...")
    # Load synthetic sales data
    sales_file = 'ml/data/synthetic_sales.csv'
    if not os.path.exists(sales_file):
        print("Historical sales data not found. Please generate the dataset first.")
        return
        
    df = pd.read_csv(sales_file)
    revenue = df['revenue'].values
    n = len(revenue)

    # 1. Simple Moving Average (SMA - 3 months)
    sma = []
    for i in range(len(revenue)):
        if i < 2:
            sma.append(revenue[i])
        else:
            sma.append(np.mean(revenue[i-2:i+1]))
            
    # Extrapolate 6 periods
    sma_forecast = []
    current_window = list(revenue[-3:])
    for _ in range(6):
        pred = np.mean(current_window)
        sma_forecast.append(pred)
        current_window.pop(0)
        current_window.append(pred)

    # 2. Exponential Smoothing (alpha = 0.3)
    alpha = 0.3
    exp_smooth = [revenue[0]]
    for i in range(1, len(revenue)):
        exp_smooth.append(alpha * revenue[i] + (1 - alpha) * exp_smooth[-1])
        
    exp_forecast = [exp_smooth[-1]] * 6

    print(f"SMA Forecast: {sma_forecast}")
    print(f"Exponential Smoothing Forecast: {exp_forecast}")
    
if __name__ == '__main__':
    advanced_forecasting()
