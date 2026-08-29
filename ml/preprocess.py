import pandas as pd
from sklearn.preprocessing import StandardScaler

def preprocess_rfm(filepath):
    df = pd.read_csv(filepath)
    features = df[['recency', 'frequency', 'monetary']]
    
    # Scale features for clustering
    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    
    scaled_df = pd.DataFrame(scaled_features, columns=['recency', 'frequency', 'monetary'])
    scaled_df['customer_id'] = df['customer_id']
    
    return df, scaled_df

def preprocess_sales(filepath):
    df = pd.read_csv(filepath)
    # Add a time index feature (0 to N-1) for regression forecasting
    df['time_idx'] = range(len(df))
    return df
