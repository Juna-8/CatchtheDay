import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import { getUser, clearUser } from '@/lib/storage';
import { User } from '@/lib/types';

export default function SettingsScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => { getUser().then(setUser); }, []);

  const logout = () => {
    Alert.alert('로그아웃', '데이터가 모두 삭제됩니다. 계속할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await clearUser();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  const teamColor = user ? TEAM_COLORS[user.favoriteTeamId] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← 뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.title}>설정</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        {user && (
          <View style={styles.profile}>
            <Text style={styles.profileEmoji}>{user.emoji}</Text>
            <Text style={styles.profileName}>{user.name}</Text>
            {teamColor && (
              <Text style={styles.profileTeam}>{teamColor.emoji} {teamColor.name}</Text>
            )}
          </View>
        )}

        <View style={styles.menu}>
          <SettingItem label="앱 버전" value="1.0.0 (MVP)" />
          <SettingItem label="데이터" value="로컬 저장" />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>데이터 초기화 및 재설정</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function SettingItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.settingItem}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  back: { fontSize: FONT.md, color: COLORS.primary, fontWeight: '600' },
  title: { fontSize: FONT.lg, fontWeight: '800', color: COLORS.textPrimary },

  content: { flex: 1, padding: SPACING.md, gap: SPACING.lg },
  profile: { alignItems: 'center', paddingVertical: SPACING.lg, gap: 8 },
  profileEmoji: { fontSize: 56 },
  profileName: { fontSize: FONT.xxl, fontWeight: '800', color: COLORS.textPrimary },
  profileTeam: { fontSize: FONT.md, color: COLORS.textSecondary },

  menu: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  settingLabel: { fontSize: FONT.md, color: COLORS.textPrimary },
  settingValue: { fontSize: FONT.md, color: COLORS.textMuted },

  logoutBtn: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.lose + '40',
  },
  logoutText: { fontSize: FONT.md, color: COLORS.lose, fontWeight: '600' },
});
