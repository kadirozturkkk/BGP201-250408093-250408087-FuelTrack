import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import CustomButton from '../components/CustomButton';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Merhaba {user?.displayName || 'sürücü'}</Text>
      <CustomButton title="Yakıt aldım" onPress={() => navigation.navigate('FillForm')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  greeting: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
});
