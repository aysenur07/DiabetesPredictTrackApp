import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { createActivity, getUserProfile, getAllActivities } from '../services/ActivityService';

const IndividualDashboard = () => {
    const navigation = useNavigation<any>();
    const [profile, setProfile] = useState<any>(null);
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    
    const [food, setFood] = useState('');
    const [sport, setSport] = useState('');
    const [duration, setDuration] = useState('');
    const [water, setWater] = useState(0);

    // Modal States
    const [guideVisible, setGuideVisible] = useState(false);
    const [guideType, setGuideType] = useState<'good' | 'bad'>('good');

    const fetchData = async () => {
        try {
            const [profileData, activitiesData] = await Promise.all([
                getUserProfile('adult'),
                getAllActivities()
            ]);
            
            console.log('--- Individual Dashboard Fetch Results ---');
            console.log('Profile Data:', profileData?.prediction ? 'Found' : 'Missing');
            console.log('Activities Count:', activitiesData?.length);

            setProfile(profileData?.prediction || null);
            setActivities(activitiesData || []);
        } catch (error: any) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [])
    );

    const handleAddActivity = async (type: 'food' | 'exercise' | 'water', name: string, extra?: string) => {
        if (!name && type !== 'water') return;
        
        setActionLoading(true);
        try {
            await createActivity({
                type,
                name: type === 'water' ? `${name} Bardak Su` : name,
                points: 0,
                status: 'approved',
                duration: type === 'exercise' ? extra : undefined,
                quantity: type === 'food' ? extra : undefined,
            });
            Alert.alert('Başarılı', 'Kaydedildi!');
            setFood('');
            setSport('');
            setDuration('');
            fetchData(); // Refresh list
        } catch (error: any) {
            Alert.alert('Hata', error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const recommendedFoods = [
        "Yeşil Yapraklı Sebzeler (Ispanak, Pazı)",
        "Tam Tahıllar (Yulaf, Çavdar)",
        "Baklagiller (Mercimek, Nohut)",
        "Kuruyemişler (Çiğ Badem, Ceviz)",
        "Balık (Izgara veya Buharda)",
        "Yoğurt ve Kefir",
        "Çilek, Yaban Mersini (Sınırlı)"
    ];

    const avoidFoods = [
        "Şekerli İçecekler ve Asitli İçecekler",
        "Beyaz Ekmek ve Hamur İşleri",
        "Paketli Hazır Atıştırmalıklar",
        "Kızartılmış Gıdalar",
        "Aşırı Tatlı Meyveler (Kavun, İncir)",
        "Meyve Suları",
        "Bal, Reçel ve Pekmez (Aşırı kullanım)"
    ];

    if (loading) {
        return <ActivityIndicator size="large" color="#a29bfe" style={{flex: 1}} />;
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Bireysel Takip Paneli</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.logoutText}>Çıkış</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Profile Summary */}
                <View style={styles.welcomeCard}>
                    <Text style={styles.welcomeText}>Güncel Durumunuz</Text>
                    {profile ? (
                        <View style={styles.profileRow}>
                            <View style={styles.profileItem}>
                                <Text style={styles.profileLabel}>Risk Skoru</Text>
                                <Text style={styles.profileValue}>%{profile.score}</Text>
                            </View>
                            <View style={styles.profileItem}>
                                <Text style={styles.profileLabel}>Seviye</Text>
                                <Text style={styles.profileValue}>{profile.risk_level}</Text>
                            </View>
                            <View style={styles.profileItem}>
                                <Text style={styles.profileLabel}>BMI</Text>
                                <Text style={styles.profileValue}>{profile.inputs?.bmi || '-'}</Text>
                            </View>
                        </View>
                    ) : (
                        <Text style={{color: '#fff'}}>Henüz bir ölçüm verisi yok.</Text>
                    )}
                </View>

                {/* Guide Buttons */}
                <View style={styles.guideRow}>
                    <TouchableOpacity 
                        style={[styles.guideBtn, {backgroundColor: '#2ecc71'}]}
                        onPress={() => { setGuideType('good'); setGuideVisible(true); }}
                    >
                        <Text style={styles.guideBtnText}>✅ Neler Yemeli?</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.guideBtn, {backgroundColor: '#e74c3c'}]}
                        onPress={() => { setGuideType('bad'); setGuideVisible(true); }}
                    >
                        <Text style={styles.guideBtnText}>❌ Nelerden Kaçınmalı?</Text>
                    </TouchableOpacity>
                </View>

                {/* Entry Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📝 Yeni Giriş Yap</Text>
                    <View style={styles.card}>
                        <Text style={styles.label}>🍎 Besin</Text>
                        <TextInput style={styles.input} placeholder="Örn: Salata" value={food} onChangeText={setFood} />
                        <TouchableOpacity style={styles.saveBtn} onPress={() => handleAddActivity('food', food)}>
                            <Text style={styles.saveBtnText}>Kaydet</Text>
                        </TouchableOpacity>

                        <View style={{height: 15}} />

                        <Text style={styles.label}>🏃 Spor & Süre</Text>
                        <View style={styles.inputRow}>
                            <TextInput style={[styles.input, {flex: 2}]} placeholder="Örn: Yürüyüş" value={sport} onChangeText={setSport} />
                            <TextInput style={[styles.input, {flex: 1}]} placeholder="Süre" value={duration} onChangeText={setDuration} />
                        </View>
                        <TouchableOpacity style={[styles.saveBtn, {backgroundColor: '#3498db'}]} onPress={() => handleAddActivity('exercise', sport, duration)}>
                            <Text style={styles.saveBtnText}>Kaydet</Text>
                        </TouchableOpacity>

                        <View style={{height: 15}} />

                        <Text style={styles.label}>💧 Su (Bardak)</Text>
                        <View style={styles.waterRow}>
                            <TouchableOpacity
                                style={styles.waterControl}
                                onPress={() => setWater(w => Math.max(0, w - 1))}
                            >
                                <Text style={styles.waterControlText}>-</Text>
                            </TouchableOpacity>
                            <Text style={styles.waterValue}>{water} Bardak</Text>
                            <TouchableOpacity
                                style={styles.waterControl}
                                onPress={() => setWater(w => w + 1)}
                            >
                                <Text style={styles.waterControlText}>+</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity
                            style={[styles.saveBtn, {backgroundColor: '#00b894'}]}
                            onPress={() => {
                                if (water > 0) {
                                    handleAddActivity('water', `${water} Bardak Su`);
                                    setWater(0);
                                }
                            }}
                        >
                            <Text style={styles.saveBtnText}>💧 {water} Bardak Kaydet</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* History Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🕒 Bugünün Geçmişi</Text>
                    {activities.length > 0 ? (
                        activities.map((item, index) => (
                            <View key={index} style={styles.historyItem}>
                                <Text style={styles.historyEmoji}>
                                    {item.type === 'food' ? '🍎' : item.type === 'exercise' ? '🏃' : '💧'}
                                </Text>
                                <View style={{flex: 1}}>
                                    <Text style={styles.historyName}>{item.name}</Text>
                                    <Text style={styles.historyTime}>
                                        {new Date(item.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        {item.duration ? ` • ${item.duration}` : ''}
                                    </Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noData}>Henüz kayıtlı bir aktivite yok.</Text>
                    )}
                </View>
                
                <View style={{height: 50}} />
            </ScrollView>

            {/* Guide Modal */}
            <Modal visible={guideVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={[styles.modalTitle, {color: guideType === 'good' ? '#2ecc71' : '#e74c3c'}]}>
                            {guideType === 'good' ? 'Diyabet İçin Önerilenler' : 'Kaçınılması Gerekenler'}
                        </Text>
                        <ScrollView style={{maxHeight: 400}}>
                            {(guideType === 'good' ? recommendedFoods : avoidFoods).map((item, i) => (
                                <View key={i} style={styles.modalItem}>
                                    <Text style={styles.modalItemText}>• {item}</Text>
                                </View>
                            ))}
                        </ScrollView>
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setGuideVisible(false)}>
                            <Text style={styles.closeBtnText}>Kapat</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    logoutText: { color: '#e74c3c', fontWeight: 'bold' },
    content: { padding: 15 },
    welcomeCard: { backgroundColor: '#6c5ce7', borderRadius: 20, padding: 20, marginBottom: 15 },
    welcomeText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    profileRow: { flexDirection: 'row', justifyContent: 'space-between' },
    profileItem: { alignItems: 'center' },
    profileLabel: { color: '#efefff', fontSize: 12 },
    profileValue: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    guideRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    guideBtn: { flex: 1, padding: 15, borderRadius: 15, alignItems: 'center', elevation: 2 },
    guideBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#333' },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 15, elevation: 1 },
    label: { fontSize: 13, color: '#666', marginBottom: 5, fontWeight: 'bold' },
    input: { backgroundColor: '#f8f9fa', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#eee' },
    inputRow: { flexDirection: 'row', gap: 10 },
    saveBtn: { backgroundColor: '#2ecc71', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 8 },
    saveBtnText: { color: '#fff', fontWeight: 'bold' },
    waterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginVertical: 10 },
    waterControl: { backgroundColor: '#E3F2FD', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    waterControlText: { fontSize: 26, fontWeight: 'bold', color: '#2196F3' },
    waterValue: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', minWidth: 80, textAlign: 'center' },
    historyItem: { backgroundColor: '#fff', padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 8, elevation: 1 },
    historyEmoji: { fontSize: 24, marginRight: 12 },
    historyName: { fontSize: 15, fontWeight: '600' },
    historyTime: { fontSize: 12, color: '#999' },
    noData: { textAlign: 'center', color: '#999', marginTop: 10 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#fff', borderRadius: 25, padding: 25 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    modalItem: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
    modalItemText: { fontSize: 15, color: '#444' },
    closeBtn: { backgroundColor: '#333', padding: 15, borderRadius: 15, marginTop: 20, alignItems: 'center' },
    closeBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default IndividualDashboard;
