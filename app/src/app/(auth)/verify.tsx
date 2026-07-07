import { useState } from 'react';
import { View, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen, H2, Body, Field, Button } from '../../ui';
import { AuthApi } from '../../api';
import { useAuth } from '../../auth';
import { spacing } from '../../theme';

export default function Verify() {
  const router = useRouter();
  const { signInWithToken } = useAuth();
  const params = useLocalSearchParams<{ email: string; devCode?: string }>();
  const [code, setCode] = useState(params.devCode ?? '');
  const [loading, setLoading] = useState(false);

  const onVerify = async () => {
    setLoading(true);
    try {
      const res: any = await AuthApi.verifyEmail({ email: params.email!, code });
      await signInWithToken(res.accessToken, res.user);
      router.replace('/'); // 인증 완료 → 온보딩으로 자동 분기
    } catch (e: any) {
      Alert.alert('인증 실패', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <H2>이메일 인증</H2>
      <Body dim>{params.email}로 보낸 6자리 코드를 입력해 주세요.</Body>
      {params.devCode ? <Body dim>개발용 코드: {params.devCode}</Body> : null}
      <View style={{ height: spacing.lg }} />
      <Field label="인증코드" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
      <Button label="인증 완료" onPress={onVerify} loading={loading} />
    </Screen>
  );
}
