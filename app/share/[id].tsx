import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { getUser, getVisits, computeStats } from '@/lib/storage';
import { getGameById, STADIUMS } from '@/lib/kbo-data';
import { User, Visit, VisitStats } from '@/lib/types';
import Button from '@/components/ui/Button';

export default function ShareScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const cardRef = useRef<typeof ViewShot>(null);
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getUser(), getVisits()]).then(([u, visits]) => {
      setUser(u);
      if (u && visits.length > 0) setStats(computeStats(visits, u.favoriteTeamId));
    });
  }, []);

  const saveToGallery = async () => {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '갤러리 저장 권한이 필요합니다.');
        return;
      }
      const uri = await (cardRef.current as any).capture();
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('저장 완료!', '갤러리에 저장됐어요. 인스타에 올려보세요! 📸');
    } catch {
      Alert.alert('오류', '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const shareCard = async () => {
    if (!cardRef.current) return;
    try {
      const uri = await (cardRef.current as any).capture();
      await Share.share({ url: uri, message: `직관 승률 ${stats?.winRate ?? 0}% 🔥 #직관 #야구` });
    } catch {}
  };

  const teamColor = user ? TEAM_COLORS[user.favoriteTeamId] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>공유 카드</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.cardWrapper}>
        {/* @ts-ignore */}
        <ViewShot ref={cardRef} options={{ format: 'png', quality: 1 }} style={styles.shotWrapper}>
          <LinearGradient
            colors={teamColor
              ? [teamColor.primary, teamColor.primary + 'AA', '#0A0A14']
              : ['#6C63FF', '#4A42DD', '#0A0A14']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            {/* 앱 로고 */}
            <View style={styles.cardLogo}>
              <Text style={styles.cardLogoText}>⚾ 직관</Text>
            </View>

            {/* 팀 이모지 */}
            <Text style={styles.cardTeamEmoji}>
              {teamColor?.emoji ?? '⚾'}
            </Text>

            {/* 핵심 지표 */}
            <Text style={styles.cardRate}>{stats?.winRate ?? 0}%</Text>
            <Text style={styles.cardRateLabel}>직관 승률</Text>

            {/* 세부 */}
            <View style={styles.cardStats}>
              <CardStat label="총 직관" value={`${stats?.total ?? 0}번`} />
              <View style={styles.cardStatDivider} />
              <CardStat label="승" value={`${stats?.wins ?? 0}`} />
              <View style={styles.cardStatDivider} />
              <CardStat label="패" value={`${stats?.losses ?? 0}`} />
            </View>

            {/* 유저 */}
            <Text style={styles.cardUser}>{user?.emoji} {user?.name}의 직관 기록</Text>
          </LinearGradient>
        </ViewShot>
      </View>

      {/* 액션 버튼 */}
      <View style={styles.actions}>
        <Button label="📥 갤러리에 저장" onPress={saveToGallery} fullWidth loading={saving} />
        <Button label="📤 공유하기" variant="secondary" onPress={shareCard} fullWidth />
        <Button label="닫기" variant="ghost" onPress={() => router.back()} fullWidth />
      </View>
    </SafeAreaView>
  );
}

function CardStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cardStatItem}>
      <Text style={styles.cardStatValue}>{value}</Text>
      <Text style={styles.cardStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: FONT.xl, color: COLORS.textPrimary },
  headerTitle: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },

  cardWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  shotWrapper: { width: 320, borderRadius: RADIUS.xl, overflow: 'hidden' },
  card: {
    width: 320, aspectRatio: 0.75,
    alignItems: 'center', justifyContent: 'center',
    padding: SPACING.xl, gap: 16,
  },
  cardLogo: {
    position: 'absolute', top: 20, left: 20,
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  cardLogoText: { color: '#fff', fontSize: FONT.sm, fontWeight: '700' },
  cardTeamEmoji: { fontSize: 64 },
  cardRate: { fontSize: 80, fontWeight: '900', color: '#fff', lineHeight: 88 },
  cardRateLabel: { fontSize: FONT.lg, color: 'rgba(255,255,255,0.7)', fontWeight: '700', marginTop: -8 },
  cardStats: { flexDirection: 'row', alignItems: 'center', gap: 20, marginTop: 8 },
  cardStatItem: { alignItems: 'center', gap: 2 },
  cardStatValue: { fontSize: FONT.xxl, fontWeight: '800', color: '#fff' },
  cardStatLabel: { fontSize: FONT.xs, color: 'rgba(255,255,255,0.6)' },
  cardStatDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)' },
  cardUser: {
    position: 'absolute', bottom: 20,
    fontSize: FONT.sm, color: 'rgba(255,255,255,0.7)', fontWeight: '600',
  },

  actions: { padding: SPACING.md, gap: SPACING.sm },
});
