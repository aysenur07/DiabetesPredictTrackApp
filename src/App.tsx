import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './screens/HomeScreen';
import PredictionScreen from './screens/PredictionScreen';
import LoginScreen from './screens/LoginScreen';
import PanelSelectionScreen from './screens/PanelSelectionScreen';
import ChildDashboard from './screens/ChildDashboard';
import ParentDashboard from './screens/ParentDashboard';
import AdultChoiceScreen from './screens/AdultChoiceScreen';
import IndividualDashboard from './screens/IndividualDashboard';
import RegisterScreen from './screens/RegisterScreen';

export type RootStackParamList = {
    Prediction: undefined;
    Home: undefined;
    Login: undefined;
    PanelSelection: { role?: string };
    ChildDashboard: undefined;
    ParentDashboard: undefined;
    AdultChoice: undefined;
    IndividualDashboard: undefined;
    Register: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const App = () => {
    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <StatusBar barStyle="dark-content" />
                <Stack.Navigator initialRouteName="Login">
                    <Stack.Screen
                        name="Prediction"
                        component={PredictionScreen}
                        options={{ title: 'Diyabet Tahmini' }}
                    />
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ title: 'Giriş Yap', headerShown: false }}
                    />
                    <Stack.Screen
                        name="Register"
                        component={RegisterScreen}
                        options={{ title: 'Kayıt Ol', headerShown: false }}
                    />
                    <Stack.Screen
                        name="PanelSelection"
                        component={PanelSelectionScreen}
                        options={{ title: 'Panel Seçin', headerShown: false }}
                    />
                    <Stack.Screen
                        name="ChildDashboard"
                        component={ChildDashboard}
                        options={{ title: 'Çocuk Kahraman Paneli', headerShown: false }}
                    />
                    <Stack.Screen
                        name="ParentDashboard"
                        component={ParentDashboard}
                        options={{ title: 'Ebeveyn Kontrol Paneli' }}
                    />
                    <Stack.Screen
                        name="AdultChoice"
                        component={AdultChoiceScreen}
                        options={{ title: 'Yetişkin Seçimi' }}
                    />
                    <Stack.Screen
                        name="IndividualDashboard"
                        component={IndividualDashboard}
                        options={{ title: 'Bireysel Takip Paneli' }}
                    />
                    <Stack.Screen name="Home" component={HomeScreen} />
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
};

export default App;
