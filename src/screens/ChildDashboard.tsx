import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { createActivities, getPoints, getUserProfile } from '../services/ActivityService';
import { predictDiabetesRisk, PredictionInputs } from '../services/PredictionService';

interface ActivityItem {
    type: 'food' | 'exercise' | 'water';
    name: string;
    points: number;
    duration?: string;
    quantity?: string;
    status: 'pending';
}

const ChildDashboard = () => {
    const [points, setPoints] = useState(0);
    const [loading, setLoading] = useState(false);
    const [pendingList, setPendingList] = useState<ActivityItem[]>([]);
    
    // Prediction (Health) State
    const [showPrediction, setShowPrediction] = useState(true);
    const [predictionLoading, setPredictionLoading] = useState(false);
    const [healthForm, setHealthForm] = useState<PredictionInputs>({
        gender: 'Female',
        age: 0,
        hypertension: false,
        heartDisease: false,
        smokingHistory: 'never',
        bmi: 0,
        hba1c: 0,
        bloodGlucose: 0,
    });

    // Activity States
    const [food, setFood] = useState('');
    const [quantity, setQuantity] = useState('');
    const [exercise, setExercise] = useState('');
    const [duration, setDuration] = useState('');
    const [waterGlasses, setWaterGlasses] = useState(0);

    useFocusEffect(
        React.useCallback(() => {
            fetchInitialData();
        }, [])
    );

    const fetchInitialData = async () => {
        try {
            const [p, profileData] = await Promise.all([
                getPoints(),
                getUserProfile('child')
            ]);
            setPoints(p);
            
            if (profileData && profileData.prediction) {
                const prev = profileData.prediction.inputs;
                setHealthForm({
                    gender: prev.gender || 'Female',
                    age: prev.age || 0,
                    hypertension: prev.hypertension || false,
                    heartDisease: prev.heartDisease || false,
                    smokingHistory: prev.smokingHistory || 'never',
                    bmi: prev.bmi || 0,
                    hba1c: prev.hba1c || 0,
                    bloodGlucose: prev.bloodGlucose || 0,
                });
            }
        } catch (error) {
            console.error('Fetch Initial Data Error:', error);
        }
    };

    const handleHealthSubmit = async () => {
        if (healthForm.age <= 0) {
            Alert.alert('Hata', 'Lütfen geçerli bir yaş girin.');
            return;
        }
        setPredictionLoading(true);
        try {
            const result = await predictDiabetesRisk(healthForm, 'child');
            Alert.alert('Harika!', `Sağlık verilerin başarıyla ebeveynine iletildi.\nDurum: ${result.status}`);
            setShowPrediction(false);
        } catch (error) {
            Alert.alert('Hata', 'Veriler gönderilirken bir sorun oluştu.');
        } finally {
            setPredictionLoading(false);
        }
    };

    const addToPending = (type: 'food' | 'exercise' | 'water', name: string, itemPoints: number, extra?: string) => {
        if (!name && type !== 'water') {
            Alert.alert('Uyarı', 'Lütfen bilgileri doldur!');
            return;
        }

        const newItem: ActivityItem = {
            type,
            name: type === 'water' ? `${name} Bardak Su` : name,
            points: itemPoints,
            status: 'pending',
            duration: type === 'exercise' ? extra : undefined,
            quantity: type === 'food' ? extra : undefined,
        };

        setPendingList([...pendingList, newItem]);
        if (type === 'food') { setFood(''); setQuantity(''); }
        if (type === 'exercise') { setExercise(''); setDuration(''); }
    };

    const handleBulkSubmit = async () => {
        if (pendingList.length === 0) return;
        setLoading(true);
        try {
            await createActivities(pendingList);
            Alert.alert('Harika!', 'Tüm girişlerin ebeveynine gönderildi! 🚀');
            setPendingList([]);
            fetchInitialData();
        } catch (error: any) {
            Alert.alert('Hata', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Kahraman Paneli 🌟</Text>
                <View style={styles.pointsBadge}>
                    <Text style={styles.pointsText}>{points} Puan</Text>
                </View>
            </View>

            <ScrollView style={styles.scrollContent}>
                {/* Prediction / Health Info Section */}
                <View style={[styles.section, {backgroundColor: '#E8F5E9', borderColor: '#4CAF50', borderWidth: 1}]}>
                    <TouchableOpacity onPress={() => setShowPrediction(!showPrediction)} style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, {color: '#2E7D32'}]}>🩺 Sağlık Durumu Testi (Tahmin)</Text>
                        <Text>{showPrediction ? '🔼' : '🔽'}</Text>
                    </TouchableOpacity>
                    
                    {showPrediction && (
                        <View style={{marginTop: 10}}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Yaşın</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    placeholder="Örn: 12"
                                    value={healthForm.age > 0 ? healthForm.age.toString() : ''}
                                    onChangeText={(v) => setHealthForm({ ...healthForm, age: parseInt(v) || 0 })}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Boy/Kilo (BMI)</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    placeholder="Örn: 18.5"
                                    value={healthForm.bmi > 0 ? healthForm.bmi.toString() : ''}
                                    onChangeText={(v) => setHealthForm({ ...healthForm, bmi: parseFloat(v) || 0 })}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Kan Şekeri (HbA1c)</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    placeholder="Örn: 5.5"
                                    value={healthForm.hba1c > 0 ? healthForm.hba1c.toString() : ''}
                                    onChangeText={(v) => setHealthForm({ ...healthForm, hba1c: parseFloat(v) || 0 })}
                                />
                            </View>
                            
                            <TouchableOpacity 
                                style={[styles.addBtn, {backgroundColor: '#4CAF50'}]}
                                onPress={handleHealthSubmit}
                                disabled={predictionLoading}
                            >
                                {predictionLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.addBtnText}>Verilerimi Güncelle</Text>}
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Food Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🍎 Ne Yedin?</Text>
                    <TextInput style={styles.input} placeholder="Yemek adı" value={food} onChangeText={setFood} />
                    <TextInput style={[styles.input, {marginTop: 10}]} placeholder="Miktar" value={quantity} onChangeText={setQuantity} />
                    <TouchableOpacity style={styles.addBtn} onPress={() => addToPending('food', food, 10, quantity)}>
                        <Text style={styles.addBtnText}>Listeye Ekle (+10 Puan)</Text>
                    </TouchableOpacity>
                </View>

                {/* Exercise Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>⚽ Ne Spor Yaptın?</Text>
                    <TextInput style={styles.input} placeholder="Spor adı" value={exercise} onChangeText={setExercise} />
                    <TextInput style={[styles.input, {marginTop: 10}]} placeholder="Süre" value={duration} onChangeText={setDuration} />
                    <TouchableOpacity style={[styles.addBtn, {backgroundColor: '#3498db'}]} onPress={() => addToPending('exercise', exercise, 20, duration)}>
                        <Text style={styles.addBtnText}>Listeye Ekle (+20 Puan)</Text>
                    </TouchableOpacity>
                </View>

                {/* Water Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>💧 Su İçtin mi?</Text>
                    <View style={styles.waterRow}>
                        <TouchableOpacity onPress={() => setWaterGlasses(Math.max(0, waterGlasses - 1))} style={styles.waterControl}><Text style={styles.waterControlText}>-</Text></TouchableOpacity>
                        <Text style={styles.waterValue}>{waterGlasses} Bardak</Text>
                        <TouchableOpacity onPress={() => setWaterGlasses(waterGlasses + 1)} style={styles.waterControl}><Text style={styles.waterControlText}>+</Text></TouchableOpacity>
                    </View>
                    <TouchableOpacity style={[styles.addBtn, {backgroundColor: '#2ecc71'}]} onPress={() => { if(waterGlasses > 0) { addToPending('water', waterGlasses.toString(), waterGlasses * 5); setWaterGlasses(0); } }}>
                        <Text style={styles.addBtnText}>Su Girişini Ekle (+{waterGlasses * 5} Puan)</Text>
                    </TouchableOpacity>
                </View>

                {/* Staging List */}
                {pendingList.length > 0 && (
                    <View style={styles.listContainer}>
                        <Text style={styles.listTitle}>Onaya Gönderilecekler ({pendingList.length})</Text>
                        {pendingList.map((item, index) => (
                            <View key={index} style={styles.listItem}>
                                <View style={{flex: 1}}>
                                    <Text style={styles.itemText}>{item.name}</Text>
                                    <Text style={styles.itemSubText}>{item.quantity || item.duration || ''}</Text>
                                </View>
                                <TouchableOpacity onPress={() => {
                                    const newList = [...pendingList];
                                    newList.splice(index, 1);
                                    setPendingList(newList);
                                }}><Text>❌</Text></TouchableOpacity>
                            </View>
                        ))}
                        <TouchableOpacity style={styles.bulkSubmitBtn} onPress={handleBulkSubmit} disabled={loading}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.bulkSubmitText}>Hepsini Onaya Gönder 🚀</Text>}
                        </TouchableOpacity>
                    </View>
                )}
                <View style={{height: 50}} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF9E3' },
    header: { padding: 25, backgroundColor: '#FFD93D', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 5 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#4D4D4D' },
    pointsBadge: { backgroundColor: '#FFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    pointsText: { fontWeight: 'bold', color: '#FF8400', fontSize: 16 },
    scrollContent: { padding: 15 },
    section: { backgroundColor: '#FFF', padding: 15, borderRadius: 20, marginBottom: 15, elevation: 2 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#333' },
    inputGroup: { marginBottom: 10 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#666' },
    input: { backgroundColor: '#F9F9F9', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#EEE', fontSize: 15 },
    addBtn: { backgroundColor: '#FF8400', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    addBtnText: { color: '#FFF', fontWeight: 'bold' },
    waterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginVertical: 10 },
    waterControl: { backgroundColor: '#E3F2FD', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    waterControlText: { fontSize: 24, fontWeight: 'bold', color: '#2196F3' },
    waterValue: { fontSize: 18, fontWeight: 'bold' },
    listContainer: { backgroundColor: '#F0F0F0', padding: 15, borderRadius: 20 },
    listTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
    listItem: { backgroundColor: '#FFF', padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    itemText: { fontWeight: '600' },
    itemSubText: { fontSize: 11, color: '#666' },
    bulkSubmitBtn: { backgroundColor: '#FF8400', padding: 15, borderRadius: 15, alignItems: 'center', marginTop: 10 },
    bulkSubmitText: { color: '#FFF', fontWeight: 'bold' },
});

export default ChildDashboard;
