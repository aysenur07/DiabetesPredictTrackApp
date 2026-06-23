from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import joblib
import os

app = FastAPI()

# Load model and columns
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')
COLUMNS_PATH = os.path.join(BASE_DIR, 'model_columns.pkl')

model = None
model_columns = None

if os.path.exists(MODEL_PATH) and os.path.exists(COLUMNS_PATH):
    model = joblib.load(MODEL_PATH)
    model_columns = joblib.load(COLUMNS_PATH)
else:
    print("Warning: Model files not found. Please run train_model.py first.")

class PatientData(BaseModel):
    gender: str = "Female"
    age: float = 0.0
    hypertension: int = 0
    heart_disease: int = 0
    smoking_history: str = "never"
    bmi: float = 0.0
    HbA1c_level: float = 0.0
    blood_glucose_level: float = 0.0

@app.get("/")
def home():
    return {"message": "General Diabetes Prediction ML API is running"}

@app.post("/predict")
def predict(data: PatientData):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded.")

    input_dict = data.dict()
    
    # 1. Create DataFrame for processing
    df_input = pd.DataFrame([input_dict])
    
    # 2. Extract numeric features
    X = df_input[['age', 'hypertension', 'heart_disease', 'bmi', 'HbA1c_level', 'blood_glucose_level']].copy()
    
    # 3. Handle categorical features with one-hot encoding (matching training)
    # Binary encoding gender_Male, gender_Other
    X['gender_Male'] = 1 if input_dict['gender'] == 'Male' else 0
    X['gender_Other'] = 1 if input_dict['gender'] == 'Other' else 0
    
    # smoking_history dummies
    smoking_options = ['current', 'ever', 'former', 'never', 'not current']
    for opt in smoking_options:
        X[f'smoking_history_{opt}'] = 1 if input_dict['smoking_history'] == opt else 0

    # 4. Reindex to match training columns
    df = X.reindex(columns=model_columns, fill_value=0)

    # 5. Diagnostic Logging
    print(f"Input DF Values: {df.values.tolist()[0]}")

    prediction = model.predict(df)[0]
    probabilities = model.predict_proba(df)[0]
    prob_classes = model.classes_
    
    prob_dict = {str(c): float(p) for c, p in zip(prob_classes, probabilities)}
    print(f"Probabilities: {prob_dict}")

    # Risk score is the probability of class 1 (Diabetes)
    score = 0
    if "1" in prob_dict:
        score = int(prob_dict["1"] * 100)
    elif "1.0" in prob_dict:
        score = int(prob_dict["1.0"] * 100)
    else:
        # Fallback to index 1 if available
        if len(probabilities) > 1:
            score = int(probabilities[1] * 100)
        else:
            score = int(prediction * 100)

    print(f"Final Score: {score}")

    risk_level = "Low"
    if score > 70: risk_level = "High"
    elif score > 30: risk_level = "Moderate"

    return {
        "prediction": int(prediction),
        "score": score,
        "riskLevel": risk_level,
        "probabilities": prob_dict,
        "status": "Success"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
