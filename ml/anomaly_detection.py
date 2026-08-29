import pandas as pd
import numpy as np
import os
import json

def detect_anomalies():
    print("Running Anomaly Detection algorithms on sales volumes...")
    sales_file = 'ml/data/synthetic_sales.csv'
    if not os.path.exists(sales_file):
        print("Historical sales data not found. Please generate the dataset first.")
        return
        
    df = pd.read_csv(sales_file)
    revenue = df['revenue'].values
    
    # Calculate Z-scores: (value - mean) / std
    mean_val = np.mean(revenue)
    std_val = np.std(revenue)
    z_scores = (revenue - mean_val) / std_val
    
    anomalies = []
    for idx, z in enumerate(z_scores):
        if abs(z) > 1.96: # 95% confidence threshold boundary
            anomalies.append({
                "anomalyId": f"anom-ml-{idx}",
                "detectedAt": df.iloc[idx]['month'] + "-01T23:59:59Z",
                "metric": "Monthly Sales Revenue",
                "expectedValue": float(mean_val),
                "actualValue": float(revenue[idx]),
                "deviation": float(z),
                "severity": "HIGH" if abs(z) > 2.5 else "MEDIUM",
                "description": f"Statistical variance anomaly detected in month {df.iloc[idx]['month']}. Revenue deviated by {z:.2f} standard deviations.",
                "isAcknowledged": False
            })

    os.makedirs('ml/output', exist_ok=True)
    with open('ml/output/sales_anomalies.json', 'w') as f:
        json.dump(anomalies, f, indent=2)
    print(f"Generated ml/output/sales_anomalies.json (found {len(anomalies)} anomalies)")

if __name__ == '__main__':
    detect_anomalies()
