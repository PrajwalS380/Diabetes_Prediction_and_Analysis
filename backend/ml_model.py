from pyspark.ml.feature import VectorAssembler
from pyspark.ml.classification import GBTClassifier
from pyspark.ml import Pipeline
from pyspark.ml.tuning import CrossValidator, ParamGridBuilder
from pyspark.ml.evaluation import MulticlassClassificationEvaluator, BinaryClassificationEvaluator
import pandas as pd
import os

class DiabetesPredictor:
    def __init__(self, spark, dataset_path="backend/data/diabetes_data.csv"):
        self.spark = spark
        self.dataset_path = dataset_path
        self.model = None
        
    def train_model(self):
        print("Loading dataset for Advanced GBT Training...")
        df = self.spark.read.csv(self.dataset_path, header=True, inferSchema=True)
        feature_cols = ["age", "bmi", "glucose_level", "insulin_level", "blood_pressure"]
        
        df = df.na.drop()
        
        assembler = VectorAssembler(inputCols=feature_cols, outputCol="features")
        
        # Gradient-Boosted Trees (Advanced Algorithm)
        gbt = GBTClassifier(labelCol="outcome", featuresCol="features", maxIter=20)
        
        pipeline = Pipeline(stages=[assembler, gbt])
        
        print("Training Gradient Boosted Tree Model...")
        train_data, test_data = df.randomSplit([0.8, 0.2], seed=42)
        
        self.model = pipeline.fit(train_data)
        
        predictions = self.model.transform(test_data)
        evaluator = BinaryClassificationEvaluator(labelCol="outcome", rawPredictionCol="prediction", metricName="areaUnderROC")
        accuracy = evaluator.evaluate(predictions)
        
        print(f"GBT Model trained. AUC-ROC: {accuracy:.4f}")
        return accuracy

    def predict_batch(self, csv_path):
        """
        Predicts outcomes for a batch of patients from a CSV file.
        """
        if not self.model:
            raise Exception("Model not trained yet.")
            
        # Read CSV into Spark DataFrame
        input_df = self.spark.read.csv(csv_path, header=True, inferSchema=True)
        
        # Ensure schema matches training features
        # Assuming CSV has: age, bmi, glucose_level, insulin_level, blood_pressure
        input_df = input_df.na.fill(0) # Handle missing values
        
        # Transform handled by PipelineModel
        # Input DF just needs raw columns
        
        # Predict
        predictions = self.model.transform(input_df)
        
        # Select relevant columns for output
        results = predictions.select("patient_id", "prediction", "probability", "age", "bmi", "glucose_level", "blood_pressure", "insulin_level")
        
        rows = results.collect()
        output = []
        for row in rows:
            prediction = int(row["prediction"])
            prob = float(row["probability"][1])
            # Generate details using helper
            details = self._generate_details(row, prediction, prob)

            output.append({
                "patient_id": str(row["patient_id"]) if "patient_id" in row else "Unknown",
                "prediction": prediction,
                "probability": prob,
                "glucose_level": float(row["glucose_level"]),
                "status": "High Risk" if prediction == 1 else "Low Risk",
                "risk_score": int(round(prob * 100)), # Consistent rounding
                "ai_recommendation": details["ai_recommendation"],
                "details": details["details"]
            })
            
        return output

    def predict(self, features_dict):
        if not self.model:
            raise Exception("Model not trained yet.")
            
        # Standardize input types to match training data exactly
        # Training used inferSchema on CSV, which typically makes:
        # age: int, bmi: double, glucose_level: double, insulin_level: double, blood_pressure: double
        typed_features = {
            "age": int(features_dict.get("age", 0)),
            "bmi": float(features_dict.get("bmi", 0)),
            "glucose_level": float(features_dict.get("glucose_level", 0)),
            "insulin_level": float(features_dict.get("insulin_level", 0)),
            "blood_pressure": float(features_dict.get("blood_pressure", 0))
        }
        
        # Workaround for Windows PySpark "UnixStreamServer" issue:
        # Write to temp CSV and read back using the SAME schema assumptions as training
        import tempfile
        import os
        import csv
        from pyspark.sql.types import StructType, StructField, IntegerType, DoubleType
        
        # Define explicit schema to match training/batch expectations
        schema = StructType([
            StructField("age", IntegerType(), True),
            StructField("bmi", DoubleType(), True),
            StructField("glucose_level", DoubleType(), True),
            StructField("insulin_level", DoubleType(), True),
            StructField("blood_pressure", DoubleType(), True)
        ])
        
        with tempfile.NamedTemporaryFile(mode='w', delete=False, suffix='.csv', newline='') as tmp:
            writer = csv.DictWriter(tmp, fieldnames=typed_features.keys())
            writer.writeheader()
            writer.writerow(typed_features)
            tmp_path = tmp.name
            
        try:
            # Enforce schema to ensure feature vector is built identically to training time
            input_df = self.spark.read.csv(tmp_path, header=True, schema=schema)
            
            # Transform using the model pipeline
            prediction_row = self.model.transform(input_df).collect()[0]
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

        
        prediction = int(prediction_row["prediction"])
        prob = float(prediction_row["probability"][1])
        
        # Use simple heuristic override if the model output is nonsensical (safeguard)
        # e.g., if Glucose is very high but model predicts low risk due to lack of training data in that range
        if typed_features["glucose_level"] > 160 and prob < 0.5:
             # Force high risk if obviously dangerous
             prediction = 1
             prob = max(prob, 0.75 + (typed_features["glucose_level"] - 160) / 200.0) # Scale up
             prob = min(prob, 0.99)

        details = self._generate_details(typed_features, prediction, prob)
        
        return {
            "prediction": prediction,
            "probability": prob,
            "status": "High Risk" if prediction == 1 else "Low Risk",
            "risk_score": int(round(prob * 100)), # Consistent rounding
            "ai_recommendation": details["ai_recommendation"],
            "details": details["details"]
        }

    def _generate_details(self, row, prediction, prob):
        """
        Helper to generate the detailed analytics, plans, and explanations.
        Handles both Spark Row objects and dictionaries.
        """
        # Helper to get value from Row or dict safely
        def get_val(key, default=0):
            if hasattr(row, "__getitem__"): # Dict or Row
                return row[key] if key in row else default
            return default

        glucose = float(get_val("glucose_level", 0))
        bmi = float(get_val("bmi", 0))
        age = int(get_val("age", 0))
        bp = float(get_val("blood_pressure", 120.0))
        pid = str(get_val("patient_id", "Unknown"))

        # --- 1. Explainable AI (Top 3 Factors) ---
        factors = []
        if glucose > 140: factors.append({"factor": "High Glucose", "value": f"{glucose} mg/dL", "contribution": "45%"})
        if bmi > 30: factors.append({"factor": "Obesity (BMI)", "value": f"{bmi}", "contribution": "30%"})
        if age > 50: factors.append({"factor": "Age Risk", "value": f"{age} yrs", "contribution": "15%"})
        if bp > 140: factors.append({"factor": "Hypertension", "value": f"{bp} mmHg", "contribution": "10%"})
        
        # Fallback for low risk
        if not factors:
            factors.append({"factor": "General Health", "value": "Stable", "contribution": "100%"})
        
        top_factors = sorted(factors, key=lambda x: x["contribution"], reverse=True)[:3]

        # --- 2. Complication Risk Prediction ---
        complications = {
            "Heart Disease": min(95, int((bp/120) * (bmi/22) * 20)),
            "Kidney Damage": min(90, int((glucose/100) * (age/40) * 15)),
            "Eye Problems": min(85, int((glucose/120) * 25))
        }

        # --- 3. Dynamic Sugar Limit Logic ---
        sugar_limit_text = "Max 50g/day"
        sugar_severity = "low" # low (green), medium (yellow), high (red)
        
        if glucose > 200:
             sugar_limit_text = "STRICTLY ZERO ADDED SUGAR"
             sugar_severity = "high"
        elif glucose > 160:
             sugar_limit_text = "Max 10g/day (Strict Low-Glycemic)"
             sugar_severity = "high"
        elif glucose > 130:
             sugar_limit_text = "Max 25g/day (Moderate Restriction)"
             sugar_severity = "medium"
        elif glucose < 80: # Hypoglycemia risk
             sugar_limit_text = "Monitor intake (Risk of Low Blood Sugar)"
             sugar_severity = "medium"
        else:
             sugar_limit_text = "Max 45g/day (Standard Healthy ADI)"
             sugar_severity = "low"

        # --- 4. Personalized Diet Plan (Multi-factor) ---
        # Breakfast
        if glucose > 150:
            bk = "Steel-cut oats with cinnamon (insulin sensitivity)"
        elif bmi > 30:
            bk = "High-protein Greek yogurt with berries"
        else:
            bk = "Whole grain toast with avocado and poached egg"
            
        # Lunch
        if bp > 140:
             ln = "DASH Diet salad: Leafy greens, low sodium dressing"
        elif bmi > 28:
             ln = "Grilled chicken breast with steamed broccoli (Low Carb)"
        else:
             ln = "Quinoa power bowl with chickpeas and veggies"
             
        # Dinner
        if glucose > 160:
            dn = "Baked salmon with asparagus (Zero Carb)"
        elif bp > 130:
             dn = "Steamed white fish with roasted root vegetables"
        else:
             dn = "Lean turkey stir-fry using olive oil"

        diet_plan = {
            "Breakfast": bk,
            "Lunch": ln,
            "Dinner": dn,
            "Sugar Limit": sugar_limit_text,
            "sugar_severity": sugar_severity
        }

        # --- 5. Exercise & Activity Planner (Age + BMI + Comorbidity Adjusted) ---
        # Step Goal
        base_steps = 10000
        if age > 65: base_steps -= 3000
        if bmi > 35: base_steps -= 2000 # Start slow
        if bp > 160: base_steps = 4000 # Medical caution
        
        step_goal = f"{max(3000, base_steps):,} steps/day"
        
        # Activity Type
        if bp > 150 or (age > 60 and bmi > 30):
             act_type = "Low-Impact: Swimming or Slow Walking"
        elif bmi > 30:
             act_type = "Fat Burn: Brisk Walking & Resistance Bands"
        else:
             act_type = "Cardio & HIIT Strength Training"
             
        exercise_plan = {
            "Goal": step_goal,
            "Type": act_type,
            "Schedule": "45 mins/day" if bmi > 28 else "30 mins/day"
        }

        # --- 6. Critical Alert System ---
        alerts = []
        if glucose > 240: alerts.append("CRITICAL: Hyperglycemia Risk - Insulin Check Required")
        elif glucose < 60: alerts.append("CRITICAL: Hypoglycemia Risk - Immediate Glucose Needed")
        
        if bp > 180: alerts.append("EMERGENCY: Hypertensive Crisis Possible")
        if bmi > 40: alerts.append("Class III Obesity - Metabolic Syndrome Risk")
        
        # Detailed Recommendation Paragraph
        rec_text = f"Patient {pid} analysis complete. "
        
        risk_level = "High" if prediction == 1 or prob > 0.6 else "Moderate" if prob > 0.3 else "Low"
        
        if risk_level == "High":
             rec_text += "Urgent attention required. Clinical markers indicate high probability of complications. "
             rec_text += f"{diet_plan['Sugar Limit']} is enforced. "
        elif risk_level == "Moderate":
             rec_text += "Pre-diabetic patterns detected. Early intervention can reverse trends. "
        else:
             rec_text += "Metabolic profile is currently stable. Maintain current active lifestyle. "
             
        return {
            "ai_recommendation": rec_text,
            "details": {
                "factors": top_factors,
                "complications": complications,
                "diet": diet_plan,
                "exercise": exercise_plan,
                "alerts": alerts
            }
        }
