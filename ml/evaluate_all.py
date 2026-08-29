import subprocess
import os

def run_evaluation_pipeline():
    print("============================================================")
    print("Running Master Machine Learning Pipeline & Metric Evaluation")
    print("============================================================")
    
    scripts = [
        'ml/generate_dataset.py',
        'ml/advanced_forecasting.py',
        'ml/customer_ltv.py',
        'ml/product_affinity.py',
        'ml/anomaly_detection.py',
        'ml/advanced_segmentation.py'
    ]

    for script in scripts:
        print(f"\n---> Running: {script}")
        try:
            res = subprocess.run(['python', script], capture_output=True, text=True, check=True)
            print(res.stdout)
        except subprocess.CalledProcessError as e:
            print(f"Error running script {script}:")
            print(e.stderr)
            
    print("\nML Pipeline execution completed successfully!")

if __name__ == '__main__':
    run_evaluation_pipeline()
