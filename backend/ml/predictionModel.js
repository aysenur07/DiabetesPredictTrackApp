/**
 * Bridge and Prediction UI for the Python Random Forest model.
 * This file now communicates with a FastAPI service for real ML predictions.
 */

const FASTAPI_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Sends patient data to the FastAPI ML service for prediction.
 */
const predictRisk = async (data) => {
    try {
        // Map frontend/backend keys to what our FastAPI model expects (using underscores)
        // Adjust these mappings based on your actual data structure
        const patientData = {
            gender: data.gender || 'Female',
            age: parseFloat(data.age) || 0,
            hypertension: data.hypertension ? 1 : 0,
            heart_disease: data.heartDisease ? 1 : 0,
            smoking_history: data.smokingHistory || 'never',
            bmi: parseFloat(data.bmi) || 0,
            HbA1c_level: parseFloat(data.hba1c) || 0,
            blood_glucose_level: parseFloat(data.bloodGlucose) || 0
        };

        const response = await fetch(`${FASTAPI_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(patientData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'ML Service prediction failed');
        }

        const result = await response.json();

        return {
            prediction: result.prediction,
            score: result.score,
            riskLevel: result.riskLevel,
            status: result.riskLevel === 'High' ? 'Dikkat: Yüksek Risk Altında' : (result.riskLevel === 'Moderate' ? 'Uyarı: Takip Gerekli' : 'Sistem Durumu: Kararlı'),
            probabilities: result.probabilities,
            modelType: 'Random Forest (Python)'
        };
    } catch (error) {
        console.error('Error in predictRisk bridge:', error);
        // Fallback or re-throw
        throw error;
    }
};

module.exports = { predictRisk };
