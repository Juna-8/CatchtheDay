import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation } from 'react-native';
import { ContentCard } from '@/lib/types';
import { COLORS, FONT, RADIUS, SPACING } from '@/lib/theme';

interface Props {
  card: ContentCard;
}

const TAG_COLORS: Record<string, string> = {
  '규칙': '#6C63FF',
  '관전 포인트': '#FF6B6B',
  '기초 상식': '#4CAF50',
  '야구 문화': '#FFD600',
};

export default function ContentCardView({ card }: Props) {
  const [expanded, setExpanded] = useState(false);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(e => !e);
  };

  return (
    <TouchableOpacity onPress={toggle} activeOpacity={0.85} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.emoji}>{card.emoji}</Text>
        <View style={styles.titleArea}>
          <View style={[styles.tag, { backgroundColor: (TAG_COLORS[card.tag] ?? COLORS.primary) + '25' }]}>
            <Text style={[styles.tagText, { color: TAG_COLORS[card.tag] ?? COLORS.primary }]}>{card.tag}</Text>
          </View>
          <Text style={styles.title}>{card.title}</Text>
        </View>
        <Text style={styles.arrow}>{expanded ? '▲' : '▼'}</Text>
      </View>
      {expanded && <Text style={styles.body}>{card.body}</Text>}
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
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 24, width: 36 },
  titleArea: { flex: 1, gap: 4 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  tagText: { fontSize: FONT.xs, fontWeight: '700' },
  title: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textPrimary },
  arrow: { fontSize: 10, color: COLORS.textMuted },
  body: { fontSize: FONT.sm, color: COLORS.textSecondary, lineHeight: 20, paddingLeft: 46 },
});
