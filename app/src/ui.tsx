import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, font } from './theme';

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

// 상단 안전영역(다이나믹 아일랜드)만큼 여백을 주는 헤더
export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12} style={{ marginRight: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: 24 }}>‹</Text>
          </Pressable>
        ) : null}
        {title ? <Text style={{ color: colors.text, fontSize: 24, fontFamily: font.serif, flex: 1 }}>{title}</Text> : <View style={{ flex: 1 }} />}
        {right}
      </View>
      {subtitle ? <Text style={{ color: colors.textFaint, fontSize: 13, fontFamily: font.body, marginTop: 4 }}>{subtitle}</Text> : null}
    </View>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}
export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}
export function Body({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  return <Text style={[styles.body, dim && { color: colors.textDim }]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  loading,
  variant = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'ghost' | 'social';
  disabled?: boolean;
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={loading || disabled}
      style={({ pressed }) => [
        styles.btn,
        isPrimary && styles.btnPrimary,
        variant === 'ghost' && styles.btnGhost,
        variant === 'social' && styles.btnSocial,
        (pressed || disabled) && { opacity: 0.7 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.bg : colors.text} />
      ) : (
        <Text style={[styles.btnText, isPrimary && { color: colors.bg }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label?: string }) {
  const { label, ...rest } = props;
  return (
    <View style={{ marginBottom: spacing.lg }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textFaint}
        style={styles.input}
        {...rest}
      />
    </View>
  );
}

export function Tag({ text, kind = 'tip' }: { text: string; kind?: 'tip' | 'hashtag' }) {
  return (
    <View style={[styles.tag, kind === 'hashtag' && styles.tagHash]}>
      <Text style={[styles.tagText, kind === 'hashtag' && { color: colors.sage }]}>
        {kind === 'hashtag' ? `#${text}` : text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.xl },
  h1: { color: colors.text, fontSize: 28, fontFamily: font.serif, marginBottom: spacing.sm },
  h2: { color: colors.text, fontSize: 20, fontFamily: font.serif, marginBottom: spacing.sm },
  body: { color: colors.text, fontSize: 15, lineHeight: 22, fontFamily: font.body },
  label: { color: colors.textDim, fontSize: 13, marginBottom: spacing.xs, fontFamily: font.body },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: 15,
    fontFamily: font.body,
  },
  btn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  btnPrimary: { backgroundColor: colors.gold },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  btnSocial: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  btnText: { color: colors.text, fontSize: 16, fontWeight: '600', fontFamily: font.bodyBold },
  tag: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  tagHash: { backgroundColor: 'rgba(159,190,138,0.15)' },
  tagText: { color: colors.gold, fontSize: 12, fontFamily: font.body },
});