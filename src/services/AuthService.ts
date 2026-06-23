import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// For Android Emulator, localhost is 10.0.2.2.
const API_URL = 'http://10.0.2.2:3001/api/auth';

export const register = async (email: string, password: string) => {
    try {
        const response = await axios.post(`${API_URL}/register`, { email, password });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Kayıt işlemi başarısız oldu.');
    }
};

export const login = async (email: string, password: string) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { email, password });
        const userData = response.data.data;
        
        if (userData && userData.user) {
            // Save user info to storage
            await AsyncStorage.setItem('user', JSON.stringify(userData.user));
            await AsyncStorage.setItem('userId', userData.user.id);
        }
        
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Giriş işlemi başarısız oldu.');
    }
};

export const logout = async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('userId');
};

export const getSession = async () => {
    const userId = await AsyncStorage.getItem('userId');
    return userId;
};
