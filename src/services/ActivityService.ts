import axios from 'axios';
import { getSession } from './AuthService';

const API_URL = 'http://10.0.2.2:3001/api';

export const createActivity = async (activityData: {
    userId?: string;
    type: 'food' | 'exercise' | 'water';
    name: string;
    points: number;
    status?: 'pending' | 'approved';
    duration?: string;
    quantity?: string;
}) => {
    try {
        const userId = await getSession();
        const response = await axios.post(`${API_URL}/activities`, { ...activityData, userId });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Aktivite kaydedilemedi.');
    }
};

export const createActivities = async (activities: any[]) => {
    try {
        const userId = await getSession();
        const activitiesWithUser = activities.map(a => ({ ...a, userId }));
        const response = await axios.post(`${API_URL}/activities/bulk`, { activities: activitiesWithUser });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Aktiviteler kaydedilemedi.');
    }
};

export const getPoints = async (userId?: string) => {
    try {
        const id = userId || await getSession();
        const response = await axios.get(`${API_URL}/points`, { params: { userId: id } });
        return response.data.points;
    } catch (error: any) {
        console.error('Points fetch error:', error);
        return 0;
    }
};

export const getAllActivities = async (userId?: string) => {
    try {
        const id = userId || await getSession();
        const response = await axios.get(`${API_URL}/activities`, { params: { userId: id } });
        return response.data || [];
    } catch (error: any) {
        console.error('getAllActivities error:', error?.response?.data || error.message);
        return [];
    }
};

export const getPendingActivities = async (userId?: string) => {
    try {
        const id = userId || await getSession();
        const response = await axios.get(`${API_URL}/activities/pending`, { params: { userId: id } });
        return response.data || [];
    } catch (error: any) {
        console.error('getPendingActivities error:', error?.response?.data || error.message);
        return [];
    }
};

export const updateActivityStatus = async (activityId: string, status: 'approved' | 'rejected') => {
    try {
        const response = await axios.put(`${API_URL}/activities/${activityId}/status`, { status });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Durum güncellenemedi.');
    }
};

export const getUserProfile = async (type: 'child' | 'adult' = 'child') => {
    try {
        const userId = await getSession();
        const response = await axios.get(`${API_URL}/profile`, { params: { type, userId } });
        return response.data || { prediction: null };
    } catch (error: any) {
        console.error('getUserProfile error:', error?.response?.data || error.message);
        return { prediction: null };
    }
};
