import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
  TouchableOpacity, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { getTodayGames, CONTENT_CARDS, MOCK_GAMES } from '@/lib/kbo-data';
import { getUser, getVisits } from '@/lib/storage';
import { Game, User, Visit } from '@/lib/types';
import GameCard from '@/components/GameCard';
import ContentCardView from '@/components/ContentCard';

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [todayGames, setTodayGames] = useState<Game[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [myTeamNextGame, setMyTeamNextGame] = useState<Game | null>(null);
  const [visitCount, setVisitCount] = useState(0);

  const load = useCallback(async () => {
    const [u, visits] = await Promise.all([getUser(), getVisits()]);
    setUser(u);
    setVisitCount(visits.length);
    const today = getTodayGames();
    setTodayGames(today);

    if (u) {
      const upcoming = MOCK_GAMES
        .filter(g =>
          g.status === 'scheduled' &&
          (g.homeTeamId === u.favoriteTeamId || g.awayTeamId === u.favoriteTeamId)
        )
        .sort((a, b) => a.date.localeCompare(b.date));
      setMyTeamNextGame(upcoming[0] ?? null);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const todayStr = format(new Date(), 'M월 d일 (E)', { locale: ko });
  const teamColor = user ? TEAM_COLORS[user.favoriteTeamId] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              안녕하세요{user ? `, ${user.name}님` : ''} {user ? TEAM_COLORS[user.favoriteTeamId].emoji : '⚾'}
            </Text>
            <Text style={styles.dateText}>{todayStr}</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/record/new')}
            style={styles.quickRecord}
          >
            <Text style={styles.quickRecordText}>+ 기록</Text>
          </TouchableOpacity>
        </View>

        {/* 내 팀 다음 경기 */}
        {myTeamNextGame && teamColor && (
          <View style={[styles.nextGameBanner, { borderColor: teamColor.primary + '60' }]}>
            <View style={[styles.nextGameAccent, { backgroundColor: teamColor.primary }]} />
            <View style={styles.nextGameContent}>
              <Text style={styles.nextGameLabel}>다음 경기</Text>
              <Text style={styles.nextGameDate}>
                {format(new Date(myTeamNextGame.date), 'M/d(E) HH:mm', { locale: ko })}
              </Text>
              <Text style={styles.nextGameTeams}>
                {TEAM_COLORS[myTeamNextGame.awayTeamId].emoji} vs {TEAM_COLORS[myTeamNextGame.homeTeamId].emoji}
                {'  '}
                {myTeamNextGame.awayTeamId === user?.favoriteTeamId ? '원정' : '홈'}
              </Text>
            </View>
            <Text style={styles.nextGameEmoji}>{teamColor.emoji}</Text>
          </View>
        )}

        {/* 오늘 경기 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>오늘의 경기</Text>
          {todayGames.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>오늘은 경기가 없어요 ⛺</Text>
            </View>
          ) : (
            todayGames.map(game => (
              <GameCard
                key={game.id}
                game={game}
                onPress={() => router.push(`/record/new?gameId=${game.id}`)}
              />
            ))
          )}
        </View>

        {/* 직관 현황 */}
        {visitCount > 0 && (
          <TouchableOpacity
            style={styles.statsBanner}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={styles.statsBannerText}>⚾ 나의 직관 {visitCount}회째</Text>
            <Text style={styles.statsBannerArrow}>통계 보기 →</Text>
          </TouchableOpacity>
        )}

        {/* 이게 뭐야? 콘텐츠 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>이게 뭐야? 🤔</Text>
            <Text style={styles.sectionSub}>야구 입문 가이드</Text>
          </View>
          {CONTENT_CARDS.map(card => (
            <ContentCardView key={card.id} card={card} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, gap: SPACING.md },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.sm },
  greeting: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.textPrimary },
  dateText: { fontSize: FONT.sm, color: COLORS.textSecondary, marginTop: 2 },
  quickRecord: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full },
  quickRecordText: { fontSize: FONT.sm, fontWeight: '700', color: '#fff' },

  nextGameBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    gap: 12,
  },
  nextGameAccent: { width: 4, alignSelf: 'stretch' },
  nextGameContent: { flex: 1, paddingVertical: 12, gap: 2 },
  nextGameLabel: { fontSize: FONT.xs, color: COLORS.textMuted, fontWeight: '600' },
  nextGameDate: { fontSize: FONT.md, fontWeight: '800', color: COLORS.textPrimary },
  nextGameTeams: { fontSize: FONT.sm, color: COLORS.textSecondary },
  nextGameEmoji: { fontSize: 32, paddingRight: 16 },

  section: { gap: SPACING.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  sectionTitle: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },
  sectionSub: { fontSize: FONT.sm, color: COLORS.textMuted },

  empty: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.xl, alignItems: 'center' },
  emptyText: { fontSize: FONT.md, color: COLORS.textMuted },

  statsBanner: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statsBannerText: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textPrimary },
  statsBannerArrow: { fontSize: FONT.sm, color: COLORS.primary, fontWeight: '600' },
});
