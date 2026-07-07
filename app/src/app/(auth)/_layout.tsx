import { Stack } from 'expo-router';
import { colors } from '../../theme';
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: '회원가입' }} />
      <Stack.Screen name="verify" options={{ title: '이메일 인증' }} />
    </Stack>
  );
}
