import pandas as pd
import numpy as np
import os
import json

def advanced_segmentation():
    print("Running advanced 8-tier RFM customer segmentation...")
    customers_file = 'ml/data/synthetic_customers.csv'
    if not os.path.exists(customers_file):
        print("Historical customer data not found. Please generate the dataset first.")
        return
        
    df = pd.read_csv(customers_file)
    
    # Simple RFM scoring matrices (1-5 scale)
    df['r_score'] = pd.qcut(df['recency'].rank(method='first'), 5, labels=[5, 4, 3, 2, 1]).astype(int)
    df['f_score'] = pd.qcut(df['frequency'].rank(method='first'), 5, labels=[1, 2, 3, 4, 5]).astype(int)
    df['m_score'] = pd.qcut(df['monetary'].rank(method='first'), 5, labels=[1, 2, 3, 4, 5]).astype(int)
    
    df['rfm_class'] = df['r_score'].astype(str) + df['f_score'].astype(str) + df['m_score'].astype(str)
    
    segments = []
    for idx, row in df.iterrows():
        r, f, m = row['r_score'], row['f_score'], row['m_score']
        
        # Segment taxonomy logic
        if r >= 4 and f >= 4 and m >= 4:
            segment = "CHAMPION"
        elif r >= 3 and f >= 3 and m >= 3:
            segment = "LOYAL"
        elif r >= 4 and f <= 2:
            segment = "NEW"
        elif r <= 2 and f >= 4:
            segment = "AT_RISK"
        elif r <= 1:
            segment = "CHURNED"
        else:
            segment = "REGULAR"
            
        segments.append({
            "customerId": row['customer_id'],
            "rfmClass": row['rfm_class'],
            "segment": segment,
            "rScore": int(r),
            "fScore": int(f),
            "mScore": int(m)
        })

    os.makedirs('ml/output', exist_ok=True)
    with open('ml/output/advanced_segments.json', 'w') as f:
        json.dump(segments, f, indent=2)
    print("Generated ml/output/advanced_segments.json")

if __name__ == '__main__':
    advanced_segmentation()
