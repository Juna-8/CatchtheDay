import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { format, addDays, startOfDay } from 'date-fns';
import { ko } from 'date-fns/locale';
import { COLORS, FONT, RADIUS, SPACING } from '@/lib/theme';
import { getGamesByDate, MOCK_GAMES } from '@/lib/kbo-data';
import { Game } from '@/lib/types';
import GameCard from '@/components/GameCard';

function buildWeek(): Date[] {
  const today = startOfDay(new Date());
  return Array.from({ length: 10 }, (_, i) => addDays(today, i - 1));
}

export default function ScheduleScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date()));
  const week = buildWeek();
  const games = getGamesByDate(format(selectedDate, 'yyyy-MM-dd'));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>경기 일정</Text>

        {/* Date selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateScroll}
        >
          {week.map(date => {
            const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
            const hasGames = getGamesByDate(format(date, 'yyyy-MM-dd')).length > 0;
            return (
              <TouchableOpacity
                key={date.toISOString()}
                onPress={() => setSelectedDate(date)}
                style={[styles.dateItem, isSelected && styles.dateItemSelected]}
              >
                <Text style={[styles.dateDow, isSelected && styles.dateTextSelected]}>
                  {format(date, 'E', { locale: ko })}
                </Text>
                <Text style={[styles.dateNum, isSelected && styles.dateTextSelected]}>
                  {format(date, 'd')}
                </Text>
                {isToday && <View style={[styles.todayDot, isSelected && styles.todayDotSelected]} />}
                {hasGames && !isToday && <View style={styles.gamesDot} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Games list */}
        <ScrollView contentContainerStyle={styles.gamesScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.dateLabel}>
            {format(selectedDate, 'M월 d일 (E) 경기', { locale: ko })}
          </Text>
          {games.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>😴</Text>
              <Text style={styles.emptyText}>이 날은 경기가 없어요</Text>
            </View>
          ) : (
            games.map(game => (
              <GameCard
                key={game.id}
                game={game}
                onPress={() => router.push(`/record/new?gameId=${game.id}`)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingTop: SPACING.md },
  title: { fontSize: FONT.xl, fontWeight: '800', color: COLORS.textPrimary, paddingHorizontal: SPACING.md, marginBottom: SPACING.md },

  dateScroll: { paddingHorizontal: SPACING.md, gap: 8, paddingBottom: 12 },
  dateItem: {
    width: 48,
    height: 68,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateItemSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dateDow: { fontSize: FONT.xs, color: COLORS.textMuted, fontWeight: '600' },
  dateNum: { fontSize: FONT.lg, color: COLORS.textPrimary, fontWeight: '800' },
  dateTextSelected: { color: '#fff' },
  todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.primary },
  todayDotSelected: { backgroundColor: '#fff' },
  gamesDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.accentYellow },

  gamesScroll: { padding: SPACING.md, gap: SPACING.sm },
  dateLabel: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textSecondary, marginBottom: SPACING.sm },
  empty: { alignItems: 'center', paddingVertical: SPACING.xl, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: FONT.md, color: COLORS.textMuted },
});
