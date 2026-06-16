import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONT, RADIUS, SPACING } from '@/lib/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#0A0A14', '#13131F', '#1a0a2e']}
        style={styles.gradient}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>⚾</Text>
          <Text style={styles.appName}>직관</Text>
          <Text style={styles.tagline}>30초 만에 기록하고{'\n'}자랑할 수 있는 야구 다이어리</Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          <Feature emoji="📍" text="GPS로 경기장 자동 인식" />
          <Feature emoji="📊" text="직관 승률 · 통계 자동 계산" />
          <Feature emoji="📤" text="인스타 공유 카드 자동 생성" />
          <Feature emoji="👀" text="친구 직관 기록 피드" />
          <Feature emoji="🤔" text="야구 입문 가이드 &lsquo;이게 뭐야?&rsquo;" />
        </View>

        {/* CTA */}
        <View style={styles.cta}>
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => router.push('/(auth)/setup')}
            activeOpacity={0.85}
          >
            <Text style={styles.startBtnText}>시작하기</Text>
          </TouchableOpacity>
          <Text style={styles.legal}>가입하면 이용약관에 동의한 것으로 간주됩니다</Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

function Feature({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={styles.feature}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  gradient: { flex: 1, justifyContent: 'space-between', padding: SPACING.xl },

  hero: { alignItems: 'center', paddingTop: SPACING.xl, gap: 12 },
  heroEmoji: { fontSize: 80 },
  appName: { fontSize: 56, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: -2 },
  tagline: { fontSize: FONT.lg, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 26 },

  features: { gap: SPACING.sm },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureEmoji: { fontSize: 22, width: 32 },
  featureText: { fontSize: FONT.md, color: COLORS.textSecondary, fontWeight: '500' },

  cta: { gap: 12 },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  startBtnText: { fontSize: FONT.xl, fontWeight: '800', color: '#fff' },
  legal: { fontSize: FONT.xs, color: COLORS.textMuted, textAlign: 'center' },
});
