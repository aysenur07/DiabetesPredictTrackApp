const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;

if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('Supabase client initialized.');
} else {
    console.warn('Supabase credentials missing. Predictions will not be saved.');
}

const savePrediction = async (predictionData, inputs, type = 'adult', userId = null) => {
    if (!supabase) return null;

    try {
        const { data, error } = await supabase
            .from('predictions')
            .insert([
                {
                    score: predictionData.score,
                    risk_level: predictionData.riskLevel,
                    inputs: inputs,
                    type: type,
                    user_id: userId,
                    created_at: new Date(),
                }
            ]);

        if (error) {
            console.error('Supabase Error Details:', error.message, error.details, error.hint);
            throw error;
        }
        console.log('Prediction successfully saved to Supabase ID:', data?.[0]?.id || 'Success');
        return data;
    } catch (error) {
        console.error('Supabase Save Error:', error);
        return null;
    }
};

const getPredictionHistory = async () => {
    if (!supabase) return [];

    try {
        const { data, error } = await supabase
            .from('predictions')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10);

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Supabase Fetch Error:', error);
        return [];
    }
};

const registerUser = async (email, password) => {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });
    if (error) throw error;
    return data;
};

const loginUser = async (email, password) => {
    if (!supabase) throw new Error('Supabase client not initialized');
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });
    if (error) throw error;
    return data;
};

const createActivity = async (userId, type, name, points, status = 'pending', duration = null, quantity = null) => {
    if (!supabase) return null;
    const { data, error } = await supabase
        .from('activities')
        .insert([{ 
            user_id: userId === 'null' ? null : userId, 
            type, 
            name, 
            points, 
            status, 
            duration,
            quantity,
            created_at: new Date() 
        }]);
    if (error) throw error;
    console.log(`[DEBUG] Activity created for ${userId}: ${name}`);
    return data;
};

const createActivities = async (activities) => {
    if (!supabase) return null;
    try {
        const mappedActivities = activities.map(act => ({
            user_id: (act.userId === 'null' || !act.userId) ? null : act.userId,
            type: act.type,
            name: act.name,
            points: act.points,
            status: act.status || 'pending',
            duration: act.duration || null,
            quantity: act.quantity || null,
            created_at: new Date()
        }));

        const { data, error } = await supabase
            .from('activities')
            .insert(mappedActivities);

        if (error) {
            console.error('Supabase Bulk Insert Error:', error.message, error.details);
            throw error;
        }
        console.log(`[DEBUG] Bulk inserted ${mappedActivities.length} activities.`);
        return data;
    } catch (err) {
        console.error('Bulk Insert Catch:', err);
        throw err;
    }
};

const getTotalPoints = async (userId) => {
    if (!supabase) return 0;
    try {
        let query = supabase.from('activities').select('points').eq('status', 'approved');
        if (userId && userId !== 'undefined' && userId !== 'null') {
            query = query.eq('user_id', userId);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data.reduce((sum, act) => sum + (act.points || 0), 0);
    } catch (err) {
        console.error('Points Error:', err);
        return 0;
    }
};

const getAllActivities = async (userId = null) => {
    if (!supabase) return [];
    try {
        let query = supabase.from('activities').select('*').order('created_at', { ascending: false });
        if (userId && userId !== 'undefined' && userId !== 'null') {
            query = query.eq('user_id', userId);
        }
        const { data, error } = await query;
        if (error) throw error;
        console.log(`Fetched ${data?.length || 0} activities for user: ${userId}`);
        return data;
    } catch (error) {
        console.error('Fetch Activities Error:', error);
        return [];
    }
};

const getPendingActivities = async (userId) => {
    if (!supabase) return [];
    try {
        let query = supabase.from('activities').select('*').eq('status', 'pending');
        if (userId && userId !== 'undefined' && userId !== 'null') {
            query = query.eq('user_id', userId);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        console.log(`[DEBUG] Pending activities found for ${userId}:`, data?.length || 0);
        return data;
    } catch (error) {
        console.error('Fetch Pending Error:', error);
        return [];
    }
};

const updateActivityStatus = async (activityId, status) => {
    if (!supabase) return null;
    const { data, error } = await supabase
        .from('activities')
        .update({ status })
        .eq('id', activityId);
    if (error) throw error;
    return data;
};

const getLatestPrediction = async (type = 'child', userId = null) => {
    if (!supabase) return null;
    try {
        let query = supabase.from('predictions').select('*').eq('type', type);
        if (userId && userId !== 'undefined' && userId !== 'null') {
            query = query.eq('user_id', userId);
        }
        const { data, error } = await query.order('created_at', { ascending: false }).limit(1);
        if (error) throw error;
        console.log(`[DEBUG] Latest ${type} prediction for ${userId}:`, data?.[0] ? 'Found' : 'Not Found');
        return data?.[0];
    } catch (error) {
        console.error('Fetch Prediction Error:', error);
        return null;
    }
};

module.exports = { 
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
};
