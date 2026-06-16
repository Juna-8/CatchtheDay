import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { getUser, getVisits, computeStats, deleteVisit } from '@/lib/storage';
import { STADIUMS, getGameById } from '@/lib/kbo-data';
import { User, Visit, VisitStats } from '@/lib/types';
import VisitCard from '@/components/VisitCard';
import Button from '@/components/ui/Button';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'stats' | 'history'>('stats');

  const load = useCallback(async () => {
    const [u, v] = await Promise.all([getUser(), getVisits()]);
    setUser(u);
    setVisits(v);
    if (u && v.length > 0) {
      setStats(computeStats(v, u.favoriteTeamId));
    } else {
      setStats(null);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('기록 삭제', '이 직관 기록을 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await deleteVisit(id);
          await load();
        },
      },
    ]);
  };

  const teamColor = user ? TEAM_COLORS[user.favoriteTeamId] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* 프로필 헤더 */}
        <View style={[styles.profileHeader, teamColor && { borderBottomColor: teamColor.primary + '40' }]}>
          <View style={[styles.avatar, teamColor && { backgroundColor: teamColor.primary + '30' }]}>
            <Text style={styles.avatarEmoji}>{user?.emoji ?? '⚾'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name ?? '야구 팬'}</Text>
            {teamColor && (
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeText}>{teamColor.emoji} {teamColor.name}</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.settingsBtn}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* 탭 */}
        <View style={styles.tabs}>
          {(['stats', 'history'] as const).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'stats' ? '📊 직관 통계' : '📅 직관 내역'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 통계 탭 */}
        {tab === 'stats' && (
          stats ? <StatsView stats={stats} visits={visits} onShare={() => router.push('/share/stats')} />
          : <EmptyStats onRecord={() => router.push('/record/new')} />
        )}

        {/* 내역 탭 */}
        {tab === 'history' && (
          visits.length === 0
            ? <EmptyHistory onRecord={() => router.push('/record/new')} />
            : visits.map(visit => (
              <VisitCard
                key={visit.id}
                visit={visit}
                game={getGameById(visit.gameId)}
                showDelete
                onDelete={() => handleDelete(visit.id)}
                onPress={() => router.push(`/visit/${visit.id}`)}
              />
            ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatsView({ stats, visits, onShare }: { stats: VisitStats; visits: Visit[]; onShare: () => void }) {
  const topStadiumId = Object.entries(stats.stadiumVisits).sort((a, b) => b[1] - a[1])[0];
  const topStadium = topStadiumId ? STADIUMS.find(s => s.id === topStadiumId[0]) : null;

  return (
    <View style={styles.statsContainer}>
      {/* 핵심 지표 */}
      <View style={styles.mainStat}>
        <Text style={styles.mainStatNumber}>{stats.winRate}%</Text>
        <Text style={styles.mainStatLabel}>직관 승률</Text>
        {stats.streak > 0 && stats.streakType !== 'none' && (
          <View style={[styles.streakBadge, { backgroundColor: stats.streakType === 'win' ? COLORS.win + '25' : COLORS.lose + '25' }]}>
            <Text style={[styles.streakText, { color: stats.streakType === 'win' ? COLORS.win : COLORS.lose }]}>
              {stats.streakType === 'win' ? '🔥' : '🥶'} {stats.streak}연{stats.streakType === 'win' ? '승' : '패'}
            </Text>
          </View>
        )}
      </View>

      {/* 승/무/패 */}
      <View style={styles.wldRow}>
        <StatBox label="승" value={stats.wins} color={COLORS.win} />
        <StatBox label="무" value={stats.draws} color={COLORS.draw} />
        <StatBox label="패" value={stats.losses} color={COLORS.lose} />
      </View>

      {/* 기타 통계 */}
      <View style={styles.detailStats}>
        <DetailStat emoji="⚾" label="총 직관" value={`${stats.total}번`} />
        {topStadium && <DetailStat emoji="🏟️" label="최다 방문 구장" value={topStadium.shortName} />}
        <DetailStat emoji="🏟️" label="방문한 구장 수" value={`${Object.keys(stats.stadiumVisits).length}곳`} />
      </View>

      {/* 공유 버튼 */}
      <Button
        label="📤 직관 통계 공유하기"
        variant="secondary"
        onPress={onShare}
        fullWidth
      />
    </View>
  );
}

function StatBox({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.statBox, { borderColor: color + '40' }]}>
      <Text style={[styles.statBoxValue, { color }]}>{value}</Text>
      <Text style={styles.statBoxLabel}>{label}</Text>
    </View>
  );
}

function DetailStat({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View style={styles.detailStat}>
      <Text style={styles.detailStatEmoji}>{emoji}</Text>
      <Text style={styles.detailStatLabel}>{label}</Text>
      <Text style={styles.detailStatValue}>{value}</Text>
    </View>
  );
}

function EmptyStats({ onRecord }: { onRecord: () => void }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>📊</Text>
      <Text style={styles.emptyTitle}>아직 직관 기록이 없어요</Text>
      <Text style={styles.emptySub}>첫 직관을 기록하면 나만의 통계가 만들어져요</Text>
      <Button label="+ 직관 기록하기" onPress={onRecord} />
    </View>
  );
}

function EmptyHistory({ onRecord }: { onRecord: () => void }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>⚾</Text>
      <Text style={styles.emptyTitle}>직관 기록이 없어요</Text>
      <Button label="+ 직관 기록하기" onPress={onRecord} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { gap: SPACING.md, padding: SPACING.md },

  profileHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 28 },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.textPrimary },
  teamBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.surfaceAlt, paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full },
  teamBadgeText: { fontSize: FONT.xs, color: COLORS.textSecondary, fontWeight: '600' },
  settingsBtn: { padding: 8 },
  settingsIcon: { fontSize: 22 },

  tabs: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  tabBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: FONT.sm, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: '#fff' },

  statsContainer: { gap: SPACING.md },
  mainStat: { alignItems: 'center', paddingVertical: SPACING.lg, gap: 8 },
  mainStatNumber: { fontSize: 72, fontWeight: '900', color: COLORS.textPrimary, lineHeight: 80 },
  mainStatLabel: { fontSize: FONT.md, color: COLORS.textSecondary, fontWeight: '600' },
  streakBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: RADIUS.full, marginTop: 4 },
  streakText: { fontSize: FONT.md, fontWeight: '800' },

  wldRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', gap: 4,
    borderWidth: 1,
  },
  statBoxValue: { fontSize: FONT.xxxl, fontWeight: '900' },
  statBoxLabel: { fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },

  detailStats: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  detailStat: {
    flexDirection: 'row', alignItems: 'center', padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 10,
  },
  detailStatEmoji: { fontSize: 18, width: 28 },
  detailStatLabel: { flex: 1, fontSize: FONT.md, color: COLORS.textSecondary },
  detailStatValue: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textPrimary },

  empty: { alignItems: 'center', paddingVertical: SPACING.xl, gap: 12 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: FONT.sm, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 20 },
});
