import pickle
import pandas as pd
from sklearn.metrics import silhouette_score, r2_score, accuracy_score
from preprocess import preprocess_rfm, preprocess_sales

def evaluate():
    print("----- Model Performance Evaluation -----")

    # 1. Evaluate KMeans Clustering
    df_cust, scaled_cust = preprocess_rfm('ml/data/synthetic_customers.csv')
    features = scaled_cust[['recency', 'frequency', 'monetary']]
    
    with open('ml/models/kmeans_model.pkl', 'rb') as f:
        kmeans = pickle.load(f)
    
    clusters = kmeans.predict(features)
    sil = silhouette_score(features, clusters)
    print(f"KMeans Clustering - Silhouette Score: {sil:.4f}")

    # 2. Evaluate Sales Forecasting (R-squared)
    df_sales = preprocess_sales('ml/data/synthetic_sales.csv')
    X = df_sales[['time_idx']]
    y = df_sales['revenue']
    
    with open('ml/models/sales_forecast_model.pkl', 'rb') as f:
        lr = pickle.load(f)
    
    y_pred = lr.predict(X)
    r2 = r2_score(y, y_pred)
    print(f"Linear Regression Sales Forecast - R-squared (R2): {r2:.4f}")

    # 3. Evaluate Churn Risk Classifier (Accuracy)
    X_churn = df_cust[['recency', 'frequency', 'monetary']]
    y_churn = df_cust['churn']
    
    with open('ml/models/churn_classifier_model.pkl', 'rb') as f:
        churn_clf = pickle.load(f)
        
    y_churn_pred = churn_clf.predict(X_churn)
    acc = accuracy_score(y_churn, y_churn_pred)
    print(f"Decision Tree Churn Classifier - Accuracy: {acc:.4f}")
    print("----------------------------------------")

if __name__ == '__main__':
    evaluate()
