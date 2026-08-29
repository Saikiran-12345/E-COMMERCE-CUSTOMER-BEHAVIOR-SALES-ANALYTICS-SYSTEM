import os
import pickle
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeClassifier
from preprocess import preprocess_rfm, preprocess_sales

def train():
    os.makedirs('ml/models', exist_ok=True)
    
    # 1. Train KMeans Clustering
    df_cust, scaled_cust = preprocess_rfm('ml/data/synthetic_customers.csv')
    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    kmeans.fit(scaled_cust[['recency', 'frequency', 'monetary']])
    
    with open('ml/models/kmeans_model.pkl', 'wb') as f:
        pickle.dump(kmeans, f)
    print("Trained and saved KMeans clustering model.")

    # 2. Train Sales Forecasting (Linear Regression)
    df_sales = preprocess_sales('ml/data/synthetic_sales.csv')
    X = df_sales[['time_idx']]
    y = df_sales['revenue']
    lr = LinearRegression()
    lr.fit(X, y)
    
    with open('ml/models/sales_forecast_model.pkl', 'wb') as f:
        pickle.dump(lr, f)
    print("Trained and saved sales forecasting linear regression model.")

    # 3. Train Churn Risk Classifier (Decision Tree)
    # Target label: churn
    X_churn = df_cust[['recency', 'frequency', 'monetary']]
    y_churn = df_cust['churn']
    clf = DecisionTreeClassifier(max_depth=3, random_state=42)
    clf.fit(X_churn, y_churn)
    
    with open('ml/models/churn_classifier_model.pkl', 'wb') as f:
        pickle.dump(clf, f)
    print("Trained and saved churn classifier model.")

if __name__ == '__main__':
    train()
