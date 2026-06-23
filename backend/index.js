const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const { predictRisk } = require('./ml/predictionModel');
const { 
    savePrediction, 
    getPredictionHistory, 
    registerUser, 
    loginUser,
    createActivity,
    getPendingActivities,
    updateActivityStatus,
    getLatestPrediction,
    createActivities,
    getTotalPoints,
    getAllActivities
} = require('./services/supabaseService');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Basic health check
app.get('/', (req, res) => {
    res.send('Child Diabetes Prediction API is running...');
});

// Prediction endpoint
app.post('/api/predict', async (req, res) => {
    try {
        const { userId, type, ...inputsWithoutMeta } = req.body;
        const result = await predictRisk(inputsWithoutMeta);
        
        // Save to Supabase with type and userId
        await savePrediction(result, inputsWithoutMeta, type || 'adult', userId);
        
        // Add recommendations based on risk level
        const recommendations = [];
        if (result.riskLevel === 'High') {
            recommendations.push('En kısa sürede bir pediatrik endokrinolog ile görüşün.');
        } else if (result.riskLevel === 'Moderate') {
            recommendations.push('Kan şekeri ölçümlerini düzenli yapın.');
        } else {
            recommendations.push('Sağlıklı beslenme ve aktif yaşam tarzına devam edin.');
        }

        res.json({
            ...result,
            recommendations,
        });
    } catch (error) {
        console.error('Prediction error:', error);
        res.status(500).json({ error: 'Prediction failed' });
    }
});

// History endpoint
app.get('/api/history', async (req, res) => {
    try {
        const history = await getPredictionHistory();
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await registerUser(email, password);
        res.json({ message: 'User registered successfully', data });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await loginUser(email, password);
        res.json({ message: 'Login successful', data });
    } catch (error) {
        console.error('Login error:', error);
        res.status(401).json({ error: error.message || 'Invalid email or password' });
    }
});

// Activity endpoints
app.post('/api/activities', async (req, res) => {
    try {
        const { userId, type, name, points, status, duration, quantity } = req.body;
        const data = await createActivity(userId, type, name, points, status, duration, quantity);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/activities/bulk', async (req, res) => {
    try {
        const { activities } = req.body;
        console.log(`Bulk insert request: ${activities?.length} activities, first userId: ${activities?.[0]?.userId}`);
        const data = await createActivities(activities);
        res.json(data || []);
    } catch (error) {
        console.error('Bulk insert error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/points', async (req, res) => {
    try {
        const { userId } = req.query;
        const points = await getTotalPoints(userId);
        res.json({ points });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/activities', async (req, res) => {
    try {
        const { userId } = req.query;
        console.log('Fetching all activities for userId:', userId);
        const data = await getAllActivities(userId);
        console.log('All activities count:', data?.length);
        res.json(data || []);
    } catch (error) {
        console.error('Get activities error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/activities/pending', async (req, res) => {
    try {
        const { userId } = req.query;
        console.log('Fetching pending activities for userId:', userId);
        const data = await getPendingActivities(userId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/activities/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const data = await updateActivityStatus(id, status);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/profile', async (req, res) => {
    try {
        const { type, userId } = req.query;
        console.log(`Fetching profile (type: ${type}) for userId: ${userId}`);
        const prediction = await getLatestPrediction(type || 'child', userId);
        res.json({ prediction });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
