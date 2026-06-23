import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { getPendingActivities, updateActivityStatus, getUserProfile, getAllActivities, getPoints } from '../services/ActivityService';

const ParentDashboard = () => {
    const navigation = useNavigation<any>();
    const [pendingActivities, setPendingActivities] = useState<any[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [profile, setProfile] = useState<any>(null);
    const [points, setPoints] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [pendingData, profileData, historyData, pointsVal] = await Promise.all([
                getPendingActivities(),
                getUserProfile('child'),
                getAllActivities(),
                getPoints()
            ]);
            
            console.log('--- Parent Dashboard Fetch Results ---');
            console.log('Pending Count:', pendingData?.length);
            console.log('Profile Prediction:', profileData?.prediction ? 'Yes' : 'No');
            console.log('History Count:', historyData?.length);
            console.log('Total Points:', pointsVal);

            setPendingActivities(pendingData || []);
            setProfile(profileData?.prediction || null);
            setPoints(pointsVal || 0);
            
            if (Array.isArray(historyData)) {
                setHistory(historyData.filter((a: any) => a.status !== 'pending'));
            }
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

    const handleAction = async (id: string, status: 'approved' | 'rejected') => {
        try {
            await updateActivityStatus(id, status);
            Alert.alert('Başarılı', status === 'approved' ? 'Aktivite onaylandı.' : 'Aktivite reddedildi.');
            fetchData();
        } catch (error: any) {
            Alert.alert('Hata', error.message);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#7ed6df" style={{ flex: 1 }} />;
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Ebeveyn Takip Paneli</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.logoutText}>Çıkış</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Child Profile Section */}
                <View style={styles.childCard}>
                    <Text style={styles.sectionTitle}>👶 Çocuğun Durumu</Text>
                    {profile ? (
                        <View style={styles.profileStats}>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>Risk Puanı</Text>
                                <Text style={styles.statValue}>%{profile.score}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>Durum</Text>
                                <Text style={styles.statValue}>{profile.risk_level}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>Toplam Puan</Text>
                                <Text style={styles.statValue}>⭐ {points}</Text>
                            </View>
                        </View>
                    ) : (
                        <Text style={styles.noData}>Çocuğa ait henüz bir sağlık verisi girilmemiş.</Text>
                    )}
                </View>

                {/* Pending Approvals */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>⏳ Onay Bekleyenler ({pendingActivities.length})</Text>
                    {pendingActivities.length > 0 ? (
                        pendingActivities.map((item) => (
                            <View key={item.id} style={styles.activityCard}>
                                <View style={styles.activityInfo}>
                                    <Text style={styles.activityEmoji}>
                                        {item.type === 'food' ? '🍎' : item.type === 'exercise' ? '🏃' : '💧'}
                                    </Text>
                                    <View>
                                        <Text style={styles.activityName}>{item.name}</Text>
                                        <Text style={styles.activityDetails}>
                                            {item.duration ? `Süre: ${item.duration} | ` : ''}
                                            {item.quantity ? `Miktar: ${item.quantity}` : ''}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.actionRow}>
                                    <TouchableOpacity 
                                        style={[styles.btn, styles.approveBtn]} 
                                        onPress={() => handleAction(item.id, 'approved')}
                                    >
                                        <Text style={styles.btnText}>Onayla</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[styles.btn, styles.rejectBtn]} 
                                        onPress={() => handleAction(item.id, 'rejected')}
                                    >
                                        <Text style={styles.btnText}>Reddet</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noData}>Bekleyen aktivite yok.</Text>
                    )}
                </View>

                {/* Activity History */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>📜 Geçmiş Aktiviteler</Text>
                    {history.length > 0 ? (
                        history.map((item) => (
                            <View key={item.id} style={[styles.historyItem, item.status === 'rejected' && styles.rejectedItem]}>
                                <Text style={styles.historyText}>
                                    {item.status === 'approved' ? '✅' : '❌'} {item.name} 
                                    ({new Date(item.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})
                                </Text>
                                <Text style={styles.pointsText}>{item.points > 0 ? `+${item.points} Puan` : ''}</Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noData}>Geçmiş kaydı bulunamadı.</Text>
                    )}
                </View>
                
                <View style={{height: 50}} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    logoutText: { color: '#e74c3c', fontWeight: 'bold' },
    content: { padding: 15 },
    childCard: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 20, elevation: 2 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, color: '#2c3e50' },
    profileStats: { flexDirection: 'row', justifyContent: 'space-between' },
    statBox: { alignItems: 'center' },
    statLabel: { fontSize: 12, color: '#7f8c8d' },
    statValue: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
    section: { marginBottom: 20 },
    activityCard: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 10, elevation: 1 },
    activityInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    activityEmoji: { fontSize: 24, marginRight: 12 },
    activityName: { fontSize: 16, fontWeight: '600' },
    activityDetails: { fontSize: 12, color: '#7f8c8d' },
    actionRow: { flexDirection: 'row', gap: 10 },
    btn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
    approveBtn: { backgroundColor: '#2ecc71' },
    rejectBtn: { backgroundColor: '#e74c3c' },
    btnText: { color: '#fff', fontWeight: 'bold' },
    noData: { textAlign: 'center', color: '#999', marginVertical: 10 },
    historyItem: { 
        backgroundColor: '#fff', 
        padding: 12, 
        borderRadius: 10, 
        flexDirection: 'row', 
        justifyContent: 'space-between',
        marginBottom: 8,
        borderLeftWidth: 4,
        borderLeftColor: '#2ecc71'
    },
    rejectedItem: { borderLeftColor: '#e74c3c' },
    historyText: { fontSize: 14, color: '#333' },
    pointsText: { fontSize: 12, fontWeight: 'bold', color: '#2ecc71' }
});

export default ParentDashboard;
