import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NewAppScreen } from '@react-native/new-app-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HomeScreen = () => {
    return (
        <View style={styles.container}>
            <Text style={{ fontSize: 24, color: 'red', fontWeight: 'bold' }}>
                NAVIGASYON CALISIYOR! 🚀
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});


export default HomeScreen;
