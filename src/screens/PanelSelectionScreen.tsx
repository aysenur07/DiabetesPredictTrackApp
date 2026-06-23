import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const PanelSelectionScreen = () => {
    const navigation = useNavigation<any>();

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Panel Seçimi</Text>
            <Text style={styles.subtitle}>Hangi arayüzü kullanmak istersiniz?</Text>

            <View style={styles.cards}>
                <TouchableOpacity
                    style={[styles.card, styles.childCard]}
                    onPress={() => navigation.navigate('ChildDashboard')}
                >
                    <Text style={styles.cardEmoji}>🎮</Text>
                    <Text style={styles.cardTitle}>Çocuk Paneli</Text>
                    <Text style={styles.cardDesc}>Oyun oyna, yemeklerini gir, puan topla!</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.card, styles.parentCard]}
                    onPress={() => navigation.navigate('AdultChoice')}
                >
                    <Text style={styles.cardEmoji}>🛡️</Text>
                    <Text style={styles.cardTitle}>Yetişkin Paneli</Text>
                    <Text style={styles.cardDesc}>Ebeveyn veya bireysel takip seçenekleri.</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9f9f9',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#7f8c8d',
        marginBottom: 40,
    },
    cards: {
        width: '100%',
        gap: 20,
    },
    card: {
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    childCard: {
        backgroundColor: '#ffbe76',
    },
    parentCard: {
        backgroundColor: '#7ed6df',
    },
    cardEmoji: {
        fontSize: 48,
        marginBottom: 12,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
    },
    cardDesc: {
        fontSize: 14,
        color: '#2c3e50',
        textAlign: 'center',
        opacity: 0.8,
    },
});

export default PanelSelectionScreen;
