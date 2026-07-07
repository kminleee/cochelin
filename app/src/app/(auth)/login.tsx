import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H1, Body, Field, Button } from '../../ui';
import { AuthApi } from '../../api';
import { useAuth } from '../../auth';
import { colors, spacing, font } from '../../theme';

export default function Login() {
  const router = useRouter();
  const { signInWithToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    setLoading(true);
    try {
      const res: any = await AuthApi.login({ email, password });
      await signInWithToken(res.accessToken, res.user);
      router.replace('/');
    } catch (e: any) {
      Alert.alert('로그인 실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  // 개발용 소셜 로그인: 실제 SDK 연동 전, 서버 흐름만 검증
  const onSocial = async (provider: string) => {
    setLoading(true);
    try {
      const providerId = `${provider.toLowerCase()}_dev_${Date.now()}`;
      const res: any = await AuthApi.social({ provider, providerId });
      await signInWithToken(res.accessToken, res.user);
      router.replace('/');
    } catch (e: any) {
      Alert.alert('로그인 실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ marginTop: spacing.xxl * 2, marginBottom: spacing.xl }}>
          <Text style={{ color: colors.gold, fontSize: 40, fontFamily: font.serif }}>코슐랭</Text>
          <Body dim>오늘 뭘 할지, 발견하는 앱</Body>
        </View>

        <Field label="이메일" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
        <Field label="비밀번호" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
        <Button label="로그인" onPress={onLogin} loading={loading} />
        <Button label="이메일로 가입하기" variant="ghost" onPress={() => router.push('/(auth)/register')} />

        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: spacing.xl }}>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          <Text style={{ color: colors.textFaint, marginHorizontal: spacing.md }}>또는</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
        </View>

        <Button label="Apple로 계속하기" variant="social" onPress={() => onSocial('APPLE')} />
        <Button label="카카오로 계속하기" variant="social" onPress={() => onSocial('KAKAO')} />
        <Button label="Google로 계속하기" variant="social" onPress={() => onSocial('GOOGLE')} />
      </ScrollView>
    </Screen>
  );
}
