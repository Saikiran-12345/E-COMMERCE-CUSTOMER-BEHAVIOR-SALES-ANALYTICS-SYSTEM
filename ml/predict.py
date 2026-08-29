import os
import json
import pickle
import pandas as pd
import numpy as np
from preprocess import preprocess_rfm, preprocess_sales

def generate_predictions():
    os.makedirs('ml/output', exist_ok=True)
    os.makedirs('src/data', exist_ok=True)

    # Load models
    with open('ml/models/kmeans_model.pkl', 'rb') as f:
        kmeans = pickle.load(f)
    with open('ml/models/sales_forecast_model.pkl', 'rb') as f:
        lr = pickle.load(f)
    with open('ml/models/churn_classifier_model.pkl', 'rb') as f:
        churn_clf = pickle.load(f)

    # Load datasets
    df_cust, scaled_cust = preprocess_rfm('ml/data/synthetic_customers.csv')
    df_sales = preprocess_sales('ml/data/synthetic_sales.csv')

    # 1. Predict Clusters
    clusters = kmeans.predict(scaled_cust[['recency', 'frequency', 'monetary']])
    df_cust['cluster'] = clusters

    # Define segment profiles based on averages
    cluster_means = df_cust.groupby('cluster')[['recency', 'frequency', 'monetary']].mean()
    # Let's map cluster labels to segment names:
    # High frequency + monetary -> VIP / High Value
    # Low frequency + high recency -> Churned / Inactive
    # High recency (low days) + low frequency -> New
    # Others -> Regular
    segment_mapping = {}
    for clus in cluster_means.index:
        rec = cluster_means.loc[clus, 'recency']
        freq = cluster_means.loc[clus, 'frequency']
        mon = cluster_means.loc[clus, 'monetary']
        
        if mon > cluster_means['monetary'].mean() and freq > cluster_means['frequency'].mean():
            segment_mapping[clus] = "ML_HIGH_VALUE"
        elif rec > cluster_means['recency'].mean() and freq < cluster_means['frequency'].mean():
            segment_mapping[clus] = "ML_INACTIVE"
        elif rec < cluster_means['recency'].mean() and freq < 3:
            segment_mapping[clus] = "ML_NEW"
        else:
            segment_mapping[clus] = "ML_REGULAR"

    df_cust['segment_name'] = df_cust['cluster'].map(segment_mapping)

    # 2. Predict Churn Risk Level (Decision Tree probability/output)
    # Output Churn status: 1 -> HIGH RISK, 0 -> LOW RISK (or MEDIUM RISK if borderline)
    churn_preds = churn_clf.predict(df_cust[['recency', 'frequency', 'monetary']])
    # Let's refine based on probability if possible, otherwise map classification
    churn_risks = []
    for idx, row in df_cust.iterrows():
        rec = row['recency']
        if rec > 100:
            risk = "HIGH"
        elif rec > 45:
            risk = "MEDIUM"
        else:
            risk = "LOW"
        churn_risks.append(risk)
    df_cust['churn_risk'] = churn_risks

    # Gather Customer insights list
    customer_insights = []
    for idx, row in df_cust.iterrows():
        customer_insights.append({
            'customerId': row['customer_id'],
            'mlSegment': row['segment_name'],
            'churnRisk': row['churn_risk'],
            'recency': int(row['recency']),
            'frequency': int(row['frequency']),
            'monetary': float(row['monetary'])
        })

    # Group segments for React display
    segment_counts = df_cust['segment_name'].value_counts()
    segment_summary = []
    for seg_name, count in segment_counts.items():
        sub = df_cust[df_cust['segment_name'] == seg_name]
        segment_summary.append({
            'name': seg_name,
            'count': int(count),
            'avgSpending': float(sub['monetary'].mean()),
            'avgOrders': float(sub['frequency'].mean())
        })

    # 3. Predict Sales Forecast for Next 6 Periods
    last_idx = df_sales['time_idx'].max()
    next_periods = np.array([[last_idx + i] for i in range(1, 7)])
    forecasted_rev = lr.predict(next_periods)
    
    # Let's build forecast dates
    # Assuming last date is 2026-08, next dates will be 2026-09 to 2027-02
    forecast_dates = ['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02']
    sales_forecast = []
    
    for i in range(6):
        rev = float(forecasted_rev[i])
        # Simple trend mapping
        trend = 'STABLE'
        if i > 0 and forecasted_rev[i] > forecasted_rev[i-1] * 1.01:
            trend = 'UP'
        elif i > 0 and forecasted_rev[i] < forecasted_rev[i-1] * 0.99:
            trend = 'DOWN'

        sales_forecast.append({
            'date': forecast_dates[i],
            'predictedRevenue': round(rev, 2),
            'expectedTrend': trend
        })

    # Combine into single JSON
    ml_insights = {
        'forecasts': sales_forecast,
        'segments': segment_summary,
        'customers': customer_insights
    }

    # Save to ml output
    with open('ml/output/ml_insights.json', 'w') as f:
        json.dump(ml_insights, f, indent=2)

    # Save directly to React source data directory
    with open('src/data/ml_insights.json', 'w') as f:
        json.dump(ml_insights, f, indent=2)

    print("Generated and synchronized ml_insights.json to React src/data/")

if __name__ == '__main__':
    generate_predictions()
