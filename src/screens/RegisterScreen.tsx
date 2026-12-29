import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import FormInput from '../components/FormInput';
import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validateName, validatePassword } from '../utils/validation';
import { getAuthErrorMessage } from '../services/authService';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  passwordAgain?: string;
}

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const newErrors: RegisterErrors = {
      name: validateName(name) ?? undefined,
      email: validateEmail(email) ?? undefined,
      password: validatePassword(password) ?? undefined,
      passwordAgain: password !== passwordAgain ? 'Şifreler aynı değil' : undefined,
    };
    setErrors(newErrors);
    setFormError('');
    if (Object.values(newErrors).some(Boolean)) {
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password);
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
        <Text style={styles.title}>Hesap oluştur</Text>
        <FormInput label="Ad Soyad" value={name} onChangeText={setName} error={errors.name} />
        <FormInput
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <FormInput
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          hint="En az 6 karakter"
          secureTextEntry
        />
        <FormInput
          label="Şifre (tekrar)"
          value={passwordAgain}
          onChangeText={setPasswordAgain}
          error={errors.passwordAgain}
          secureTextEntry
        />
        {formError ? <Text style={styles.formError}>{formError}</Text> : null}
        <CustomButton title="Kayıt ol" onPress={handleRegister} loading={loading} />
        <CustomButton
          title="Zaten hesabım var"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: SPACING.lg },
  title: {
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  formError: { color: COLORS.error, marginBottom: SPACING.sm, fontSize: FONT_SIZES.body },
});
