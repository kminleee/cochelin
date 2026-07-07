import { View, Text } from 'react-native';
import { colors, spacing, font } from '../../theme';

export default function Nearby() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: spacing.xl, paddingTop: spacing.xxl }}>
      <Text style={{ color: colors.text, fontSize: 22, fontFamily: font.serif }}>내 주변</Text>
      <Text style={{ color: colors.textFaint, marginTop: spacing.md }}>
        위치 권한 + 지도 연동 예정. 앵커 장소 기준 추천(/recommend)을 여기 붙일 거예요.
      </Text>
    </View>
  );
}
