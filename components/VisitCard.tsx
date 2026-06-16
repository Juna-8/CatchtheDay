import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Visit, Game } from '@/lib/types';
import { TEAMS, STADIUMS } from '@/lib/kbo-data';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface Props {
  visit: Visit;
  game?: Game;
  onPress?: () => void;
  showDelete?: boolean;
  onDelete?: () => void;
}

export default function VisitCard({ visit, game, onPress, showDelete, onDelete }: Props) {
  const stadium = STADIUMS.find(s => s.id === visit.stadiumId);
  const myTeam = TEAMS[visit.myTeamId];
  const homeTeam = game ? TEAMS[game.homeTeamId] : null;
  const awayTeam = game ? TEAMS[game.awayTeamId] : null;
  const teamColor = TEAM_COLORS[visit.myTeamId];

  const resultColor =
    visit.didMyTeamWin === true ? COLORS.win
    : visit.didMyTeamWin === false ? COLORS.lose
    : COLORS.draw;

  const resultLabel =
    visit.didMyTeamWin === true ? '승' : visit.didMyTeamWin === false ? '패' : '무';

  const dateStr = (() => {
    try {
      return format(new Date(visit.date), 'M월 d일 (E)', { locale: ko });
    } catch {
      return visit.date;
    }
  })();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.card}>
      {/* Left color strip */}
      <View style={[styles.strip, { backgroundColor: teamColor.primary }]} />

      <View style={styles.content}>
        <View style={styles.top}>
          <View style={styles.dateRow}>
            <Text style={styles.date}>{dateStr}</Text>
            <View style={[styles.resultBadge, { backgroundColor: resultColor + '25' }]}>
              <Text style={[styles.resultText, { color: resultColor }]}>{resultLabel}</Text>
            </View>
          </View>
          {showDelete && (
            <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
              <Text style={styles.deleteText}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.middle}>
          {game && homeTeam && awayTeam ? (
            <View style={styles.scoreRow}>
              <Text style={styles.teamName}>{awayTeam.emoji} {awayTeam.shortName}</Text>
              <Text style={styles.scoreText}>
                {game.awayScore ?? '-'} : {game.homeScore ?? '-'}
              </Text>
              <Text style={styles.teamName}>{homeTeam.shortName} {homeTeam.emoji}</Text>
            </View>
          ) : (
            <Text style={styles.teamName}>{myTeam.emoji} {myTeam.name}</Text>
          )}
        </View>

        <View style={styles.bottom}>
          <Text style={styles.meta}>🏟️ {stadium?.shortName ?? visit.stadiumId}</Text>
          {visit.seatSection ? <Text style={styles.meta}>💺 {visit.seatSection}</Text> : null}
        </View>

        {visit.memo ? <Text style={styles.memo} numberOfLines={1}>"{visit.memo}"</Text> : null}
      </View>

      {visit.photoUri ? (
        <Image source={{ uri: visit.photoUri }} style={styles.photo} />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  strip: { width: 4 },
  content: { flex: 1, padding: SPACING.md, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: { fontSize: FONT.sm, color: COLORS.textSecondary, fontWeight: '600' },
  resultBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  resultText: { fontSize: FONT.xs, fontWeight: '800' },
  deleteBtn: { padding: 4 },
  deleteText: { fontSize: 20, color: COLORS.textMuted },
  middle: {},
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamName: { fontSize: FONT.sm, color: COLORS.textPrimary, fontWeight: '600' },
  scoreText: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },
  bottom: { flexDirection: 'row', gap: 12 },
  meta: { fontSize: FONT.xs, color: COLORS.textMuted },
  memo: { fontSize: FONT.sm, color: COLORS.textSecondary, fontStyle: 'italic' },
  photo: { width: 72, height: '100%' },
});
