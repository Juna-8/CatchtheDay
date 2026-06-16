import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { getVisits, deleteVisit } from '@/lib/storage';
import { getGameById, STADIUMS, TEAMS } from '@/lib/kbo-data';
import { Visit, Game } from '@/lib/types';
import Button from '@/components/ui/Button';

export default function VisitDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [visit, setVisit] = useState<Visit | null>(null);
  const [game, setGame] = useState<Game | undefined>(undefined);

  useEffect(() => {
    getVisits().then(visits => {
      const v = visits.find(v => v.id === id);
      setVisit(v ?? null);
      if (v) setGame(getGameById(v.gameId));
    });
  }, [id]);

  const handleDelete = () => {
    Alert.alert('기록 삭제', '이 직관 기록을 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          if (id) await deleteVisit(id);
          router.back();
        },
      },
    ]);
  };

  if (!visit) return null;

  const teamColor = TEAM_COLORS[visit.myTeamId];
  const stadium = STADIUMS.find(s => s.id === visit.stadiumId);
  const homeTeam = game ? TEAMS[game.homeTeamId] : null;
  const awayTeam = game ? TEAMS[game.awayTeamId] : null;
  const dateStr = format(new Date(visit.date), 'yyyy년 M월 d일 (E)', { locale: ko });

  const resultColor = visit.didMyTeamWin === true ? COLORS.win
    : visit.didMyTeamWin === false ? COLORS.lose
    : COLORS.draw;
  const resultLabel = visit.didMyTeamWin === true ? '승리' : visit.didMyTeamWin === false ? '패배' : '무승부';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>직관 기록</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>삭제</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 사진 */}
        {visit.photoUri ? (
          <Image source={{ uri: visit.photoUri }} style={styles.photo} />
        ) : (
          <View style={[styles.photoPlaceholder, { backgroundColor: teamColor.primary + '20' }]}>
            <Text style={styles.photoPlaceholderEmoji}>{teamColor.emoji}</Text>
          </View>
        )}

        {/* 결과 배너 */}
        <View style={[styles.resultBanner, { backgroundColor: resultColor + '20', borderColor: resultColor + '40' }]}>
          <Text style={[styles.resultText, { color: resultColor }]}>
            {teamColor.emoji} {resultLabel}
          </Text>
        </View>

        {/* 정보 */}
        <View style={styles.info}>
          <InfoRow label="날짜" value={dateStr} />
          <InfoRow label="구장" value={stadium?.name ?? visit.stadiumId} />
          <InfoRow label="좌석" value={visit.seatSection} />
          {game && homeTeam && awayTeam && (
            <InfoRow
              label="경기"
              value={`${awayTeam.emoji} ${awayTeam.shortName} ${game.awayScore ?? '-'} : ${game.homeScore ?? '-'} ${homeTeam.shortName} ${homeTeam.emoji}`}
            />
          )}
          {game?.homeStartingPitcher && (
            <InfoRow label="선발투수" value={`${game.awayStartingPitcher} vs ${game.homeStartingPitcher}`} />
          )}
          {visit.memo && <InfoRow label="메모" value={`"${visit.memo}"`} />}
        </View>

        {/* 공유 */}
        <Button
          label="📤 공유 카드 만들기"
          variant="secondary"
          onPress={() => router.push(`/share/${visit.id}`)}
          fullWidth
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: FONT.xl, color: COLORS.textPrimary },
  headerTitle: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },
  deleteBtn: { padding: 8 },
  deleteText: { fontSize: FONT.sm, color: COLORS.lose, fontWeight: '600' },

  scroll: { gap: SPACING.md, padding: SPACING.md },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: RADIUS.lg },
  photoPlaceholder: {
    width: '100%', aspectRatio: 4 / 3, borderRadius: RADIUS.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  photoPlaceholderEmoji: { fontSize: 72 },

  resultBanner: {
    borderRadius: RADIUS.lg, padding: SPACING.md,
    alignItems: 'center', borderWidth: 1,
  },
  resultText: { fontSize: FONT.xl, fontWeight: '800' },

  info: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row', padding: SPACING.md, gap: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    alignItems: 'flex-start',
  },
  infoLabel: { width: 72, fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },
  infoValue: { flex: 1, fontSize: FONT.sm, color: COLORS.textPrimary, fontWeight: '500', lineHeight: 20 },
});
