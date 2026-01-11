import sys
import os

# Add current dir to path immediately so local imports work
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from spark_manager import get_spark_session
from analytics import DiseaseAnalytics
from ml_model import DiabetesPredictor
import uvicorn
import shutil

app = FastAPI(title="MediSpark API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

spark = None
analytics_engine = None
predictor_engine = None

@app.on_event("startup")
def startup_event():
    global spark, analytics_engine, predictor_engine
    print("Initializing Spark Session...")
    try:
        spark = get_spark_session()
        
        data_path = "backend/data/diabetes_data.csv"
        # Check for data
        if not os.path.exists(data_path):
            print("Generating mock data...")
            # We need to import relatively or ensuring path
            try:
                import data_generator
                data_generator.generate_mock_data(output_file=data_path)
            except ImportError:
                # If running from root, try this
                sys.path.append("backend")
                import data_generator
                data_generator.generate_mock_data(output_file=data_path)

        analytics_engine = DiseaseAnalytics(spark, data_path)
        predictor_engine = DiabetesPredictor(spark, data_path)
        
        # Train initial model
        print("Training initial model...")
        predictor_engine.train_model()
        print("Startup complete.")
        
    except Exception as e:
        print(f"Error during startup: {e}")
        # Don't crash app, just log
        pass

@app.get("/api/dashboard/stats")
async def get_stats(gender: str = "All", region: str = "All", min_age: int = 0, max_age: int = 120):
    if not analytics_engine: return {"error": "Initializing"}
    filters = {"gender": gender, "region": region, "min_age": min_age, "max_age": max_age}
    return analytics_engine.get_key_stats(filters)

@app.get("/api/dashboard/trends")
async def get_trends(gender: str = "All", region: str = "All", min_age: int = 0, max_age: int = 120):
    if not analytics_engine: return []
    filters = {"gender": gender, "region": region, "min_age": min_age, "max_age": max_age}
    df = analytics_engine.get_seasonal_trends(filters)
    return df.toPandas().to_dict(orient="records")

@app.get("/api/dashboard/hotspots")
async def get_hotspots(gender: str = "All", region: str = "All", min_age: int = 0, max_age: int = 120):
    if not analytics_engine: return []
    filters = {"gender": gender, "region": region, "min_age": min_age, "max_age": max_age}
    df = analytics_engine.get_regional_hotspots(filters)
    return df.toPandas().to_dict(orient="records")

@app.get("/api/ml/patterns")
async def get_ml_patterns(gender: str = "All", region: str = "All", min_age: int = 0, max_age: int = 120):
    if not analytics_engine: return []
    filters = {"gender": gender, "region": region, "min_age": min_age, "max_age": max_age}
    return analytics_engine.detect_ml_patterns(filters)

@app.post("/api/predict")
def predict(data: dict):
    if not predictor_engine: return {"error": "Initializing"}
    return predictor_engine.predict(data)

@app.post("/api/predict/batch")
async def predict_batch(file: UploadFile = File(...)):
    if not predictor_engine: return {"error": "Initializing"}
    
    # Save uploaded file temporarily
    temp_file = f"temp_{file.filename}"
    with open(temp_file, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        # Predict
        results = predictor_engine.predict_batch(temp_file)
        
        # Cleanup
        os.remove(temp_file)
        return results
    except Exception as e:
        if os.path.exists(temp_file):
            os.remove(temp_file)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
