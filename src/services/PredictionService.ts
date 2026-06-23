import axios from 'axios';
import { getSession } from './AuthService';

// For Android Emulator, localhost is 10.0.2.2. For physical/iOS, use your local IP.
const API_URL = 'http://10.0.2.2:3001/api/predict';

export interface PredictionInputs {
    gender: 'Male' | 'Female' | 'Other';
    age: number;
    hypertension: boolean;
    heartDisease: boolean;
    smokingHistory: 'never' | 'current' | 'former' | 'ever' | 'not current' | 'No Info';
    bmi: number;
    hba1c: number;
    bloodGlucose: number;
}

export interface PredictionResult {
    riskLevel: 'High' | 'Low' | 'Moderate';
    score: number;
    status: string;
    recommendations: string[];
}

export const predictDiabetesRisk = async (data: PredictionInputs, type: 'adult' | 'child' = 'adult'): Promise<PredictionResult> => {
    try {
        const userId = await getSession();
        const response = await axios.post<PredictionResult>(API_URL, { ...data, type, userId });
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        throw new Error('Tahmin sunucusuyla bağlantı kurulamadı.');
    }
};
