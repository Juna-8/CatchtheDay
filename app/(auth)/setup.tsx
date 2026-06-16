import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { TEAMS } from '@/lib/kbo-data';
import { saveUser } from '@/lib/storage';
import { TeamId, User } from '@/lib/types';
import Button from '@/components/ui/Button';

const EMOJIS = ['😎', '🔥', '⚡', '💪', '🎯', '👑', '🌟', '🏆', '🦁', '🐯', '🐻', '🦅'];

export default function SetupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('😎');
  const [teamId, setTeamId] = useState<TeamId | null>(null);
  const [loading, setLoading] = useState(false);

  const canProceed = name.trim().length > 0 && teamId !== null;

  const handleStart = async () => {
    if (!canProceed || !teamId) return;
    setLoading(true);
    try {
      const user: User = {
        id: Date.now().toString(),
        name: name.trim(),
        emoji,
        favoriteTeamId: teamId,
        createdAt: new Date().toISOString(),
      };
      await saveUser(user);
      router.replace('/(tabs)');
    } catch {
      Alert.alert('오류', '설정 저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>프로필 설정</Text>
        <Text style={styles.subtitle}>딱 한 번만 설정하면 돼요</Text>

        {/* 닉네임 */}
        <View style={styles.section}>
          <Text style={styles.label}>닉네임</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 야구왕 준혁"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
            maxLength={12}
            autoFocus
          />
        </View>

        {/* 이모지 */}
        <View style={styles.section}>
          <Text style={styles.label}>프로필 이모지</Text>
          <View style={styles.emojiGrid}>
            {EMOJIS.map(e => (
              <TouchableOpacity
                key={e}
                onPress={() => setEmoji(e)}
                style={[styles.emojiBtn, emoji === e && styles.emojiBtnSelected]}
              >
                <Text style={styles.emojiText}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 응원 팀 */}
        <View style={styles.section}>
          <Text style={styles.label}>응원하는 팀</Text>
          <View style={styles.teamGrid}>
            {(Object.keys(TEAMS) as TeamId[]).map(id => {
              const team = TEAM_COLORS[id];
              const selected = teamId === id;
              return (
                <TouchableOpacity
                  key={id}
                  onPress={() => setTeamId(id)}
                  style={[
                    styles.teamBtn,
                    { borderColor: selected ? team.primary : COLORS.border },
                    selected && { backgroundColor: team.primary + '20' },
                  ]}
                >
                  <Text style={styles.teamEmoji}>{team.emoji}</Text>
                  <Text style={[styles.teamName, selected && { color: team.primary }]}>
                    {team.name.split(' ')[1] ?? team.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Button
          label={`${emoji} 시작하기`}
          onPress={handleStart}
          fullWidth
          loading={loading}
          disabled={!canProceed}
          size="lg"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.xl, gap: SPACING.lg },

  title: { fontSize: FONT.xxxl, fontWeight: '900', color: COLORS.textPrimary },
  subtitle: { fontSize: FONT.md, color: COLORS.textSecondary, marginTop: -8 },

  section: { gap: SPACING.sm },
  label: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textSecondary },

  input: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.textPrimary,
    fontSize: FONT.lg, fontWeight: '700',
  },

  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: {
    width: 52, height: 52, borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  emojiBtnSelected: { borderColor: COLORS.primary },
  emojiText: { fontSize: 26 },

  teamGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  teamBtn: {
    width: '47%', flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.sm,
    borderWidth: 2,
  },
  teamEmoji: { fontSize: 22 },
  teamName: { fontSize: FONT.sm, fontWeight: '700', color: COLORS.textSecondary, flex: 1 },
});
