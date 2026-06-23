import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { login } from '../services/AuthService';

const LoginScreen = () => {
    const navigation = useNavigation<any>();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (email && password) {
            setLoading(true);
            try {
                await login(email, password);
                // Logic for selecting panel
                navigation.navigate('PanelSelection');
            } catch (error: any) {
                Alert.alert('Giriş Başarısız', error.message);
            } finally {
                setLoading(false);
            }
        } else {
            Alert.alert('Uyarı', 'Lütfen tüm alanları doldurun.');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.card}>
                <Text style={styles.title}>Yetişkin Girişi</Text>
                <Text style={styles.subtitle}>Sağlık takibi için giriş yapın</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Şifre"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity 
                    style={styles.loginButton} 
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.loginButtonText}>Giriş Yap</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.registerLink}
                    onPress={() => navigation.navigate('Register')}
                >
                    <Text style={styles.registerLinkText}>Hesabınız yok mu? Kayıt Ol</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.childAccess}
                    onPress={() => navigation.navigate('ChildDashboard')}
                >
                    <Text style={styles.childAccessText}>Giriş yapmadan çocuk paneline geç</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#3498db',
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#7f8c8d',
        textAlign: 'center',
        marginBottom: 32,
    },
    input: {
        backgroundColor: '#f1f2f6',
        borderRadius: 8,
        padding: 15,
        fontSize: 16,
        marginBottom: 16,
    },
    loginButton: {
        backgroundColor: '#2ecc71',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    childAccess: {
        marginTop: 20,
        alignItems: 'center',
    },
    childAccessText: {
        color: '#3498db',
        fontWeight: '600',
    },
    registerLink: {
        marginTop: 15,
        alignItems: 'center',
    },
    registerLinkText: {
        color: '#2ecc71',
        fontWeight: 'bold',
    },
});

export default LoginScreen;
