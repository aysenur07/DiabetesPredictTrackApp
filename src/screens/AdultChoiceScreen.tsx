import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const AdultChoiceScreen = () => {
    const navigation = useNavigation<any>();

    return (
        <SafeAreaView style={styles.container}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backButtonText}>← Geri</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Yetişkin Seçimi</Text>
            <Text style={styles.subtitle}>İlerlemek istediğiniz paneli seçiniz</Text>

            <View style={styles.cards}>
                <TouchableOpacity
                    style={[styles.card, styles.parentCard]}
                    onPress={() => navigation.navigate('ParentDashboard')}
                >
                    <Text style={styles.cardEmoji}>👶</Text>
                    <Text style={styles.cardTitle}>Ebeveyn Girişi</Text>
                    <Text style={styles.cardDesc}>Çocuğunuzun verilerini takip edin ve onaylayın.</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.card, styles.individualCard]}
                    onPress={() => navigation.navigate('Prediction')}
                >
                    <Text style={styles.cardEmoji}>👤</Text>
                    <Text style={styles.cardTitle}>Bireysel Giriş</Text>
                    <Text style={styles.cardDesc}>Kendi sağlık değerlerinizi takip edin.</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9f9f9',
        padding: 20,
    },
    backButton: {
        marginBottom: 20,
    },
    backButtonText: {
        fontSize: 16,
        color: '#3498db',
        fontWeight: '600',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#7f8c8d',
        marginBottom: 40,
        textAlign: 'center',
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
    parentCard: {
        backgroundColor: '#7ed6df',
    },
    individualCard: {
        backgroundColor: '#a29bfe',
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

export default AdultChoiceScreen;
