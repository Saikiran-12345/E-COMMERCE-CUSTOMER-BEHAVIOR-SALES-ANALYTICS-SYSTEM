import pandas as pd
import numpy as np
import os

def customer_ltv():
    print("Running Customer Lifetime Value (LTV) predictive model...")
    customers_file = 'ml/data/synthetic_customers.csv'
    if not os.path.exists(customers_file):
        print("Historical customer data not found. Please generate the dataset first.")
        return
        
    df = pd.read_csv(customers_file)
    
    # Simple predictive LTV model:
    # AOV = monetary / frequency
    # Lifespan based on churn risk probability
    df['aov'] = df['monetary'] / df['frequency'].replace(0, 1)
    
    # Calculate simulated churn probability: 1 - (1 / (1 + exp(recency/30)))
    df['churn_prob'] = 1 - (1 / (1 + np.exp(df['recency'] / 60)))
    df['estimated_lifespan_months'] = np.round(12 * (1 - df['churn_prob']) + 3)
    
    # LTV = Frequency/month * AOV * Lifespan
    # Assume registration duration is 12 months for simpler frequency/month rate
    df['orders_per_month'] = df['frequency'] / 12
    df['predicted_ltv'] = np.round(df['orders_per_month'] * df['aov'] * df['estimated_lifespan_months'], 2)

    df_out = df[['customer_id', 'predicted_ltv', 'estimated_lifespan_months']]
    os.makedirs('ml/output', exist_ok=True)
    df_out.to_csv('ml/output/predicted_ltv.csv', index=False)
    print("Generated ml/output/predicted_ltv.csv")

if __name__ == '__main__':
    customer_ltv()
