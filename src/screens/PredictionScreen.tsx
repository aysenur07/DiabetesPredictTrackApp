import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { predictDiabetesRisk, PredictionInputs } from '../services/PredictionService';

const PredictionScreen = () => {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState<PredictionInputs>({
        gender: 'Female',
        age: 0,
        hypertension: false,
        heartDisease: false,
        smokingHistory: 'never',
        bmi: 0,
        hba1c: 0,
        bloodGlucose: 0,
    });

    const handlePredict = async () => {
        if (form.age <= 0) {
            Alert.alert('Hata', 'Lütfen geçerli bir yaş girin.');
            return;
        }

        setLoading(true);
        try {
            const result = await predictDiabetesRisk(form, 'adult');
            Alert.alert(
                'Tahmin Sonucu',
                `${result.status}\nRisk Puanı: %${result.score}`,
                [
                    {
                        text: 'Direkt Panele Geç',
                        onPress: () => {
                            navigation.navigate('IndividualDashboard');
                        },
                    },
                ]
            );
        } catch (error) {
            Alert.alert('Hata', 'Tahmin yapılırken bir sorun oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const renderOption = (label: string, field: keyof PredictionInputs, value: any) => (
        <TouchableOpacity
            style={[
                styles.optionButton,
                form[field] === value && styles.optionButtonActive,
            ]}
            onPress={() => setForm({ ...form, [field]: value })}
        >
            <Text style={[styles.optionText, form[field] === value && styles.optionTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Diyabet Risk Tahmini</Text>
            <Text style={styles.subtitle}>Genel Diyabet Tahmin Modeli (Random Forest)</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Cinsiyet</Text>
                <View style={styles.row}>
                    {renderOption('Kadın', 'gender', 'Female')}
                    {renderOption('Erkek', 'gender', 'Male')}
                    {renderOption('Diğer', 'gender', 'Other')}
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Yaş</Text>
                <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Örn: 35"
                    onChangeText={(v) => setForm({ ...form, age: parseInt(v) || 0 })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>BMI (Vücut Kitle İndeksi)</Text>
                <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Örn: 24.5"
                    onChangeText={(v) => setForm({ ...form, bmi: parseFloat(v) || 0 })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Hipertansiyon</Text>
                <View style={styles.row}>
                    {renderOption('Var', 'hypertension', true)}
                    {renderOption('Yok', 'hypertension', false)}
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Kalp Hastalığı</Text>
                <View style={styles.row}>
                    {renderOption('Var', 'heartDisease', true)}
                    {renderOption('Yok', 'heartDisease', false)}
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Sigara Geçmişi</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                    {renderOption('Hiç', 'smokingHistory', 'never')}
                    {renderOption('Eski', 'smokingHistory', 'former')}
                    {renderOption('Mevcut', 'smokingHistory', 'current')}
                    {renderOption('Belli Değil', 'smokingHistory', 'No Info')}
                </ScrollView>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>HbA1c Seviyesi</Text>
                <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Örn: 5.5"
                    onChangeText={(v) => setForm({ ...form, hba1c: parseFloat(v) || 0 })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Kan Şekeri Seviyesi (mg/dL)</Text>
                <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Örn: 100"
                    onChangeText={(v) => setForm({ ...form, bloodGlucose: parseInt(v) || 0 })}
                />
            </View>

            <TouchableOpacity
                style={styles.predictButton}
                onPress={handlePredict}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.predictButtonText}>Tahmin Et</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.skipButton}
                onPress={() => navigation.navigate('IndividualDashboard')}
            >
                <Text style={styles.skipButtonText}>Direkt Bireysel Panele Geç</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 24,
        textAlign: 'center',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#34495e',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#dcdde1',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    horizontalScroll: {
        flexDirection: 'row',
        paddingVertical: 5,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    optionButton: {
        flex: 1,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#dcdde1',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
        marginHorizontal: 4,
    },
    optionButtonActive: {
        backgroundColor: '#3498db',
        borderColor: '#3498db',
    },
    optionText: {
        color: '#7f8c8d',
        fontWeight: '500',
    },
    optionTextActive: {
        color: '#fff',
    },
    predictButton: {
        backgroundColor: '#27ae60',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    predictButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    skipButton: {
        marginTop: 20,
        padding: 10,
        alignItems: 'center',
    },
    skipButtonText: {
        color: '#3498db',
        fontWeight: '600',
        fontSize: 15,
        textDecorationLine: 'underline',
    },
});

export default PredictionScreen;
