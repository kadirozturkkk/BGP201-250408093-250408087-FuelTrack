import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInputInstance,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import FormInput from '../components/FormInput';
import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';
import { getAuthErrorMessage } from '../services/authService';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);

  const handleLogin = async () => {
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    setErrors({ email: emailError ?? undefined, password: passwordError ?? undefined });
    setFormError('');
    if (emailError || passwordError) {
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      // Başarılı girişte AppNavigator ana ekranlara kendisi geçer
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>
          Fuel<Text style={styles.logoAccent}>Track</Text>
        </Text>
        <Text style={styles.subtitle}>Akıllı yakıt ve araç gider takibi</Text>

        <FormInput
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <FormInput
          ref={passwordRef}
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleLogin}
        />
        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <CustomButton title="Giriş yap" onPress={handleLogin} loading={loading} />
        <CustomButton
          title="Hesabın yok mu? Kayıt ol"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg },
  logo: { fontSize: FONT_SIZES.hero, fontWeight: '800', color: COLORS.text },
  logoAccent: { color: COLORS.primary },
  subtitle: { fontSize: FONT_SIZES.body, color: COLORS.textMuted, marginBottom: SPACING.xl },
  formError: { color: COLORS.error, marginBottom: SPACING.sm, fontSize: FONT_SIZES.body },
});
