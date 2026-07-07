import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H2, Body, Field, Button } from '../../ui';
import { AuthApi } from '../../api';
import { colors, spacing, radius } from '../../theme';

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [agree, setAgree] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!agree) {
      Alert.alert('약관 동의 필요', '필수 약관에 동의해 주세요.');
      return;
    }
    setLoading(true);
    try {
      const res: any = await AuthApi.register({
        email,
        password,
        nickname,
        agreeTerms: true,
        agreePrivacy: true,
        marketingConsent: marketing,
      });
      // 개발 모드에선 devCode가 응답으로 옴 → 인증 화면으로 전달
      router.push({ pathname: '/(auth)/verify', params: { email, devCode: res.devCode ?? '' } });
    } catch (e: any) {
      Alert.alert('가입 실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <H2>계정 만들기</H2>
        <View style={{ height: spacing.lg }} />
        <Field label="이메일" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Field label="비밀번호 (8자 이상)" value={password} onChangeText={setPassword} secureTextEntry />
        <Field label="닉네임" value={nickname} onChangeText={setNickname} />

        <Checkbox checked={agree} onToggle={() => setAgree(!agree)} label="[필수] 이용약관 및 개인정보처리방침 동의" />
        <Checkbox checked={marketing} onToggle={() => setMarketing(!marketing)} label="[선택] 마케팅 정보 수신 동의" />

        <View style={{ height: spacing.lg }} />
        <Button label="가입하고 인증하기" onPress={onSubmit} loading={loading} />
      </ScrollView>
    </Screen>
  );
}

function Checkbox({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <Pressable onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
      <View
        style={{
          width: 22, height: 22, borderRadius: radius.sm, marginRight: spacing.md,
          borderWidth: 1.5, borderColor: checked ? colors.gold : colors.border,
          backgroundColor: checked ? colors.gold : 'transparent',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        {checked ? <Text style={{ color: colors.bg, fontWeight: '900' }}>✓</Text> : null}
      </View>
      <Text style={{ color: colors.textDim, flex: 1 }}>{label}</Text>
    </Pressable>
  );
}
