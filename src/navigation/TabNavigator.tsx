import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { TabParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import FillHistoryScreen from '../screens/FillHistoryScreen';
import VehiclesScreen from '../screens/VehiclesScreen';
import StatsScreen from '../screens/StatsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { COLORS, FONT_SIZES } from '../constants/theme';

const Tab = createBottomTabNavigator<TabParamList>();

// Sekme simgeleri: ek ikon kütüphanesi kurmamak için basit karakterler
const ICONS: Record<keyof TabParamList, string> = {
  Home: '⛽',
  History: '☰',
  Vehicles: '🚗',
  Stats: '▤',
  Profile: '👤',
};

// Sekme simgesi (render dışında tanımlanır, her çizimde yeniden oluşmaz)
function tabIcon(name: keyof TabParamList) {
  return ({ color }: { color: string }) => (
    <Text style={{ color, fontSize: FONT_SIZES.title }}>{ICONS[name]}</Text>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        headerTitleStyle: { fontWeight: '800' },
        tabBarIcon: tabIcon(route.name),
      })}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Ana Sayfa' }} />
      <Tab.Screen name="History" component={FillHistoryScreen} options={{ title: 'Geçmiş' }} />
      <Tab.Screen name="Vehicles" component={VehiclesScreen} options={{ title: 'Araçlar' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ title: 'İstatistik' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}
