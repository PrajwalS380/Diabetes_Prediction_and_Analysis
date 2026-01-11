import pandas as pd
import numpy as np
import random
import uuid
from datetime import datetime, timedelta

def generate_mock_data(num_records=10000, output_file="healthcare_diabetes_data.csv"):
    """
    Generates a synthetic diabetes dataset.
    """
    print(f"Generating {num_records} records...")
    
    regions = ["North", "South", "East", "West", "Central"]
    
    data = {
        "patient_id": [str(uuid.uuid4()) for _ in range(num_records)],
        "age": np.random.randint(18, 90, num_records),
        "gender": np.random.choice(["Male", "Female"], num_records),
        "region": np.random.choice(regions, num_records),
        "bmi": np.round(np.random.normal(26.5, 4.0, num_records), 1),
        "glucose_level": np.random.randint(70, 200, num_records),
        "insulin_level": np.random.randint(15, 276, num_records),
        "blood_pressure": np.random.randint(60, 140, num_records),
        "timestamp": [
            (datetime.now() - timedelta(days=random.randint(0, 365))).strftime("%Y-%m-%d %H:%M:%S")
            for _ in range(num_records)
        ]
    }
    
    df = pd.DataFrame(data)
    
    # Simple logic for 'outcome' (diabetes risk) based on features to make ML learnable
    # Risk factor: High Glucose + High BMI + Age > 45
    def calculate_outcome(row):
        risk_score = 0
        if row['glucose_level'] > 140: risk_score += 2
        if row['bmi'] > 30: risk_score += 2
        if row['age'] > 45: risk_score += 1
        if row['insulin_level'] > 160: risk_score += 1
        
        # Add some randomness
        if risk_score >= 3:
            return 1 if random.random() > 0.1 else 0
        else:
            return 1 if random.random() > 0.9 else 0

    df['outcome'] = df.apply(calculate_outcome, axis=1)
    
    # Save to CSV
    # Using 'backend/data' directory
    import os
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    df.to_csv(output_file, index=False)
    print(f"Data saved to {output_file}")
    return output_file

if __name__ == "__main__":
    generate_mock_data(num_records=20000, output_file="backend/data/diabetes_data.csv")
