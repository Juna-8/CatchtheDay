import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TeamId } from '@/lib/types';
import { TEAM_COLORS } from '@/lib/theme';

interface Props {
  teamId: TeamId;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

const SIZES = {
  sm: { box: 28, font: 14 },
  md: { box: 40, font: 20 },
  lg: { box: 56, font: 28 },
};

export default function TeamBadge({ teamId, size = 'md', showName = false }: Props) {
  const team = TEAM_COLORS[teamId];
  const s = SIZES[size];

  return (
    <View style={styles.wrapper}>
      <View style={[styles.badge, { width: s.box, height: s.box, backgroundColor: team.primary, borderRadius: s.box / 2 }]}>
        <Text style={{ fontSize: s.font }}>{team.emoji}</Text>
      </View>
      {showName && (
        <Text style={[styles.name, { fontSize: size === 'sm' ? 10 : size === 'md' ? 12 : 14 }]}>
          {team.name.split(' ')[0]}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 4 },
  badge: { alignItems: 'center', justifyContent: 'center' },
  name: { color: '#A0A0B8', fontWeight: '600' },
});
