import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { useAuth } from '../context/AuthContext';
import TabNavigator from './TabNavigator';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import FillFormScreen from '../screens/FillFormScreen';
import { LoadingView } from '../components/StatusViews';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingView message="Oturum kontrol ediliyor…" />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          // Giriş yapılmışsa: sekmeler + üstüne açılan form ekranları
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />
            <Stack.Screen
              name="FillForm"
              component={FillFormScreen}
              options={({ route }) => ({ title: route.params?.fillId ? 'Dolumu düzenle' : 'Yakıt aldım' })}
            />
          </>
        ) : (
          // Giriş yapılmamışsa: sadece giriş ve kayıt
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Kayıt ol' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
