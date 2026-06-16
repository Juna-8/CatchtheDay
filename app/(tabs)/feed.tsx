import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { TEAMS, STADIUMS, getGameById } from '@/lib/kbo-data';
import { toggleLike, getLikedIds } from '@/lib/storage';
import { FeedItem } from '@/lib/types';
import { useFocusEffect } from 'expo-router';

// Mock 피드 데이터 (실제 서비스에서는 Supabase realtime으로 교체)
const MOCK_FEED: FeedItem[] = [
  {
    id: 'f001',
    userId: 'u1',
    userName: '수빈',
    userEmoji: '🐯',
    visit: {
      id: 'v1',
      gameId: 'g001',
      date: new Date().toISOString().split('T')[0],
      stadiumId: 'jamsil',
      seatSection: '3루 내야',
      memo: '엔스 진짜 멋있다ㅜㅜ LG 화이팅!',
      myTeamId: 'LG',
      didMyTeamWin: true,
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    game: {
      id: 'g001',
      date: new Date().toISOString().split('T')[0],
      time: '18:30',
      homeTeamId: 'LG',
      awayTeamId: 'KIA',
      stadiumId: 'jamsil',
      homeScore: 3,
      awayScore: 2,
      status: 'final',
      homeStartingPitcher: '엔스',
      awayStartingPitcher: '양현종',
    },
    likes: 24,
    liked: false,
    comments: 3,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'f002',
    userId: 'u2',
    userName: '민준',
    userEmoji: '🐻',
    visit: {
      id: 'v2',
      gameId: 'g032',
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      stadiumId: 'busan',
      seatSection: '외야 응원석',
      memo: '사직구장 치킨 진짜 맛있음 ㅋㅋ 근데 왜 짐',
      myTeamId: 'LOTTE',
      didMyTeamWin: false,
      createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
    },
    game: {
      id: 'g032',
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      time: '18:30',
      homeTeamId: 'LOTTE',
      awayTeamId: 'NC',
      stadiumId: 'busan',
      homeScore: 2,
      awayScore: 4,
      status: 'final',
    },
    likes: 11,
    liked: false,
    comments: 5,
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
  },
  {
    id: 'f003',
    userId: 'u3',
    userName: '지은',
    userEmoji: '🚀',
    visit: {
      id: 'v3',
      gameId: 'g002',
      date: new Date().toISOString().split('T')[0],
      stadiumId: 'incheon',
      seatSection: '1루 내야',
      memo: '김광현 오늘 퍼펙트 아니냐고 5이닝까지',
      myTeamId: 'SSG',
      didMyTeamWin: true,
      createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
    game: {
      id: 'g002',
      date: new Date().toISOString().split('T')[0],
      time: '18:30',
      homeTeamId: 'SSG',
      awayTeamId: 'NC',
      stadiumId: 'incheon',
      homeScore: 5,
      awayScore: 1,
      status: 'final',
      homeStartingPitcher: '김광현',
    },
    likes: 38,
    liked: false,
    comments: 8,
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
];

export default function FeedScreen() {
  const [feed, setFeed] = useState<FeedItem[]>(MOCK_FEED);
  const [refreshing, setRefreshing] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useFocusEffect(useCallback(() => {
    getLikedIds().then(ids => setLikedIds(ids));
  }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  };

  const onLike = async (itemId: string) => {
    const nowLiked = await toggleLike(itemId);
    setLikedIds(prev => {
      const next = new Set(prev);
      nowLiked ? next.add(itemId) : next.delete(itemId);
      return next;
    });
    setFeed(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, likes: item.likes + (nowLiked ? 1 : -1), liked: nowLiked }
        : item
    ));
  };

  const renderItem = ({ item }: { item: FeedItem }) => {
    const isLiked = likedIds.has(item.id);
    const teamColor = TEAM_COLORS[item.visit.myTeamId];
    const homeTeam = TEAMS[item.game.homeTeamId];
    const awayTeam = TEAMS[item.game.awayTeamId];
    const stadium = STADIUMS.find(s => s.id === item.visit.stadiumId);
    const ago = getTimeAgo(item.createdAt);

    const resultColor = item.visit.didMyTeamWin === true ? COLORS.win
      : item.visit.didMyTeamWin === false ? COLORS.lose
      : COLORS.draw;
    const resultLabel = item.visit.didMyTeamWin === true ? '승' : item.visit.didMyTeamWin === false ? '패' : '무';

    return (
      <View style={styles.card}>
        {/* 유저 정보 */}
        <View style={styles.cardHeader}>
          <View style={[styles.userAvatar, { backgroundColor: teamColor.primary + '30' }]}>
            <Text style={styles.userAvatarEmoji}>{item.userEmoji}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.cardMeta}>{stadium?.shortName} · {ago}</Text>
          </View>
          <View style={[styles.resultChip, { backgroundColor: resultColor + '20' }]}>
            <Text style={[styles.resultChipText, { color: resultColor }]}>{resultLabel}</Text>
          </View>
        </View>

        {/* 경기 정보 */}
        <View style={styles.gameRow}>
          <Text style={styles.gameTeams}>
            {awayTeam.emoji} {awayTeam.shortName} {item.game.awayScore} : {item.game.homeScore} {homeTeam.shortName} {homeTeam.emoji}
          </Text>
        </View>

        {/* 좌석 & 메모 */}
        <Text style={styles.seatText}>💺 {item.visit.seatSection}</Text>
        {item.visit.memo && (
          <Text style={styles.memoText}>"{item.visit.memo}"</Text>
        )}

        {/* 좋아요 */}
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onLike(item.id)} style={styles.likeBtn}>
            <Text style={[styles.likeIcon, isLiked && styles.likeIconActive]}>
              {isLiked ? '❤️' : '🤍'}
            </Text>
            <Text style={[styles.likeCount, isLiked && styles.likeCountActive]}>
              {item.likes + (isLiked && !item.liked ? 1 : !isLiked && item.liked ? -1 : 0)}
            </Text>
          </TouchableOpacity>
          <Text style={styles.commentCount}>💬 {item.comments}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>친구 피드</Text>
        <Text style={styles.subtitle}>오늘 직관한 친구들</Text>
      </View>
      <FlatList
        data={feed}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>👀</Text>
            <Text style={styles.emptyTitle}>아직 친구 기록이 없어요</Text>
            <Text style={styles.emptySub}>친구를 팔로우하면 직관 기록이 여기 보여요</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}분 전`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}시간 전`;
  return `${Math.floor(hrs / 24)}일 전`;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  headerRow: { padding: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: FONT.sm, color: COLORS.textMuted, marginTop: 2 },

  list: { padding: SPACING.md, gap: SPACING.md },

  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md, gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  userAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  userAvatarEmoji: { fontSize: 20 },
  userInfo: { flex: 1 },
  userName: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textPrimary },
  cardMeta: { fontSize: FONT.xs, color: COLORS.textMuted, marginTop: 2 },
  resultChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  resultChipText: { fontSize: FONT.sm, fontWeight: '800' },

  gameRow: {},
  gameTeams: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textPrimary },
  seatText: { fontSize: FONT.sm, color: COLORS.textMuted },
  memoText: { fontSize: FONT.sm, color: COLORS.textSecondary, fontStyle: 'italic' },

  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  likeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  likeIcon: { fontSize: 18 },
  likeIconActive: {},
  likeCount: { fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },
  likeCountActive: { color: COLORS.accent },
  commentCount: { fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },

  empty: { alignItems: 'center', paddingVertical: SPACING.xl, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: FONT.sm, color: COLORS.textMuted, textAlign: 'center' },
});
