import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Game } from '@/lib/types';
import { TEAMS } from '@/lib/kbo-data';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';

interface Props {
  game: Game;
  onPress?: () => void;
  compact?: boolean;
}

const STATUS_LABEL: Record<string, string> = {
  scheduled: '예정',
  live: '진행중',
  final: '종료',
  cancelled: '취소',
  postponed: '우천취소',
};

export default function GameCard({ game, onPress, compact = false }: Props) {
  const home = TEAMS[game.homeTeamId];
  const away = TEAMS[game.awayTeamId];
  const homeColor = TEAM_COLORS[game.homeTeamId];
  const awayColor = TEAM_COLORS[game.awayTeamId];
  const isFinal = game.status === 'final';
  const isLive = game.status === 'live';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.card}>
      <View style={styles.statusRow}>
        <View style={[styles.statusBadge, isLive && styles.statusLive]}>
          <Text style={[styles.statusText, isLive && styles.statusLiveText]}>
            {STATUS_LABEL[game.status]}
          </Text>
        </View>
        <Text style={styles.time}>{game.time}</Text>
      </View>

      <View style={styles.matchup}>
        {/* Away */}
        <View style={styles.teamSide}>
          <View style={[styles.teamEmoji, { backgroundColor: awayColor.primary + '30' }]}>
            <Text style={styles.emoji}>{away.emoji}</Text>
          </View>
          <Text style={styles.teamName}>{away.shortName}</Text>
          {isFinal && (
            <Text style={[styles.score, game.awayScore! > game.homeScore! && styles.scoreWin]}>
              {game.awayScore}
            </Text>
          )}
        </View>

        <View style={styles.vs}>
          {isFinal
            ? <Text style={styles.vsText}>{game.awayScore} : {game.homeScore}</Text>
            : <Text style={styles.vsTextMuted}>VS</Text>
          }
        </View>

        {/* Home */}
        <View style={[styles.teamSide, styles.teamRight]}>
          <View style={[styles.teamEmoji, { backgroundColor: homeColor.primary + '30' }]}>
            <Text style={styles.emoji}>{home.emoji}</Text>
          </View>
          <Text style={styles.teamName}>{home.shortName}</Text>
          {isFinal && (
            <Text style={[styles.score, game.homeScore! > game.awayScore! && styles.scoreWin]}>
              {game.homeScore}
            </Text>
          )}
        </View>
      </View>

      {!compact && game.homeStartingPitcher && (
        <View style={styles.pitchers}>
          <Text style={styles.pitcher}>{game.awayStartingPitcher}</Text>
          <Text style={styles.pitcherLabel}>선발</Text>
          <Text style={styles.pitcher}>{game.homeStartingPitcher}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  statusBadge: { backgroundColor: COLORS.surfaceAlt, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  statusLive: { backgroundColor: COLORS.accent },
  statusText: { fontSize: FONT.xs, color: COLORS.textSecondary, fontWeight: '600' },
  statusLiveText: { color: '#fff' },
  time: { fontSize: FONT.xs, color: COLORS.textMuted },

  matchup: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamSide: { alignItems: 'center', gap: 6, flex: 1 },
  teamRight: { alignItems: 'center' },
  teamEmoji: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 24 },
  teamName: { fontSize: FONT.sm, color: COLORS.textSecondary, fontWeight: '600' },
  score: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.textMuted },
  scoreWin: { color: COLORS.textPrimary },

  vs: { alignItems: 'center', paddingHorizontal: 8 },
  vsText: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 1 },
  vsTextMuted: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.textMuted },

  pitchers: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  pitcher: { fontSize: FONT.sm, color: COLORS.textSecondary, fontWeight: '600' },
  pitcherLabel: { fontSize: FONT.xs, color: COLORS.textMuted, paddingHorizontal: 8 },
});
