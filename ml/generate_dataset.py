import os
import pandas as pd
import numpy as np

def generate_data():
    os.makedirs('ml/data', exist_ok=True)
    np.random.seed(42)

    # 1. Generate RFM Customer Data for Clustering & Churn
    n_customers = 100
    customer_ids = [f"cust-{i}" for i in range(1, n_customers + 1)]
    
    # Recency: days since last purchase (1 to 180)
    recency = np.random.randint(1, 180, size=n_customers)
    # Frequency: number of purchases (1 to 25)
    frequency = np.random.randint(1, 25, size=n_customers)
    # Monetary: total spending ($10 to $5000)
    monetary = frequency * np.random.uniform(20, 200, size=n_customers)
    monetary = np.round(monetary, 2)
    
    # Churn Label: 1 if churned/high risk (typically high recency, low frequency/monetary)
    # Let's create a probability based on recency and frequency
    churn_prob = 1 / (1 + np.exp(-(recency/30 - frequency/4)))
    churn_label = np.random.binomial(1, churn_prob)

    customer_df = pd.DataFrame({
        'customer_id': customer_ids,
        'recency': recency,
        'frequency': frequency,
        'monetary': monetary,
        'churn': churn_label
      })
    customer_df.to_csv('ml/data/synthetic_customers.csv', index=False)
    print("Generated ml/data/synthetic_customers.csv")

    # 2. Generate Historical Sales Data for Forecasting (24 months)
    months = pd.date_range(start='2024-09-01', periods=24, freq='MS')
    # Generate sales with upward trend and seasonality
    base_sales = 8000
    trend = np.arange(24) * 200
    seasonality = np.sin(np.arange(24) * (2 * np.pi / 12)) * 1500
    noise = np.random.normal(0, 500, size=24)
    
    sales = base_sales + trend + seasonality + noise
    sales = np.round(np.clip(sales, 3000, 25000), 2)

    sales_df = pd.DataFrame({
        'month': months.strftime('%Y-%m'),
        'revenue': sales
    })
    sales_df.to_csv('ml/data/synthetic_sales.csv', index=False)
    print("Generated ml/data/synthetic_sales.csv")

if __name__ == '__main__':
    generate_data()
