import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, Image, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { COLORS, FONT, RADIUS, SPACING, TEAM_COLORS } from '@/lib/theme';
import {
  MOCK_GAMES, STADIUMS, getStadiumById, getNearestStadium, getTodayGames, TEAMS,
} from '@/lib/kbo-data';
import { getUser, saveVisit } from '@/lib/storage';
import { Game, Stadium, TeamId, Visit } from '@/lib/types';
import Button from '@/components/ui/Button';
import GameCard from '@/components/GameCard';

type Step = 'game' | 'seat' | 'photo' | 'done';

export default function NewRecordScreen() {
  const router = useRouter();
  const { gameId } = useLocalSearchParams<{ gameId?: string }>();

  const [step, setStep] = useState<Step>('game');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);
  const [seatSection, setSeatSection] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [memo, setMemo] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [myTeamId, setMyTeamId] = useState<TeamId>('LG');
  const [nearbyGames, setNearbyGames] = useState<Game[]>([]);

  useEffect(() => {
    getUser().then(u => { if (u) setMyTeamId(u.favoriteTeamId); });

    if (gameId) {
      const game = MOCK_GAMES.find(g => g.id === gameId);
      if (game) {
        setSelectedGame(game);
        const stadium = getStadiumById(game.stadiumId);
        if (stadium) setSelectedStadium(stadium);
        setStep('seat');
      }
    } else {
      detectNearbyGame();
    }
  }, [gameId]);

  const detectNearbyGame = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const stadium = getNearestStadium(loc.coords.latitude, loc.coords.longitude);
        if (stadium) {
          setSelectedStadium(stadium);
          const todayGames = getTodayGames().filter(g => g.stadiumId === stadium.id);
          setNearbyGames(todayGames);
          if (todayGames.length === 1) {
            setSelectedGame(todayGames[0]);
            setStep('seat');
          }
        } else {
          setNearbyGames(getTodayGames());
        }
      } else {
        setNearbyGames(getTodayGames());
      }
    } catch {
      setNearbyGames(getTodayGames());
    } finally {
      setLocating(false);
    }
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const save = async () => {
    if (!selectedGame || !selectedStadium) return;
    setLoading(true);
    try {
      const isHome = selectedGame.homeTeamId === myTeamId;
      const isAway = selectedGame.awayTeamId === myTeamId;
      let didWin: boolean | undefined;
      if (selectedGame.status === 'final' && selectedGame.homeScore !== undefined && selectedGame.awayScore !== undefined) {
        if (isHome) didWin = selectedGame.homeScore > selectedGame.awayScore;
        else if (isAway) didWin = selectedGame.awayScore > selectedGame.homeScore;
      }

      const visit: Visit = {
        id: Date.now().toString(),
        gameId: selectedGame.id,
        date: selectedGame.date,
        stadiumId: selectedStadium.id,
        seatSection,
        photoUri: photoUri ?? undefined,
        memo: memo.trim() || undefined,
        myTeamId,
        didMyTeamWin: didWin,
        createdAt: new Date().toISOString(),
      };
      await saveVisit(visit);
      setStep('done');
    } catch (e) {
      Alert.alert('오류', '저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step: Game selection ─────────────────────────────────────────────────
  if (step === 'game') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>어느 경기 직관했어요?</Text>
          <View style={{ width: 36 }} />
        </View>

        {locating ? (
          <View style={styles.center}>
            <ActivityIndicator color={COLORS.primary} size="large" />
            <Text style={styles.locatingText}>근처 경기장 찾는 중...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.list}>
            {nearbyGames.length === 0 && (
              <Text style={styles.listNote}>오늘의 KBO 경기</Text>
            )}
            {(nearbyGames.length > 0 ? nearbyGames : getTodayGames()).map(game => (
              <GameCard
                key={game.id}
                game={game}
                onPress={() => {
                  setSelectedGame(game);
                  const s = getStadiumById(game.stadiumId);
                  if (s) setSelectedStadium(s);
                  setStep('seat');
                }}
              />
            ))}
            <TouchableOpacity style={styles.manualBtn} onPress={() => setStep('seat')}>
              <Text style={styles.manualBtnText}>경기를 모르겠어요 (수동 입력)</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    );
  }

  // ── Step: Seat ───────────────────────────────────────────────────────────
  if (step === 'seat') {
    const sections = selectedStadium?.sections ?? [];
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('game')} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>좌석 구역 선택</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {selectedGame && (
            <GameCard game={selectedGame} compact />
          )}

          <Text style={styles.sectionLabel}>구역을 선택하세요</Text>
          <View style={styles.sectionGrid}>
            {sections.map(s => (
              <TouchableOpacity
                key={s}
                onPress={() => setSeatSection(s)}
                style={[styles.sectionChip, seatSection === s && styles.sectionChipSelected]}
              >
                <Text style={[styles.sectionChipText, seatSection === s && styles.sectionChipTextSelected]}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="직접 입력 (예: 1루 내야 B블록 12열)"
            placeholderTextColor={COLORS.textMuted}
            value={seatSection}
            onChangeText={setSeatSection}
          />

          <Button
            label="다음 → 사진"
            onPress={() => setStep('photo')}
            fullWidth
            disabled={!seatSection}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Step: Photo + Memo ───────────────────────────────────────────────────
  if (step === 'photo') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('seat')} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>사진 & 메모</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {/* Photo picker */}
          {photoUri ? (
            <TouchableOpacity onPress={pickPhoto}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            </TouchableOpacity>
          ) : (
            <View style={styles.photoPlaceholder}>
              <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                <Text style={styles.photoBtnIcon}>📸</Text>
                <Text style={styles.photoBtnText}>카메라로 찍기</Text>
              </TouchableOpacity>
              <View style={styles.photoDivider} />
              <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
                <Text style={styles.photoBtnIcon}>🖼️</Text>
                <Text style={styles.photoBtnText}>갤러리에서 선택</Text>
              </TouchableOpacity>
            </View>
          )}

          {photoUri && (
            <TouchableOpacity onPress={() => setPhotoUri(null)} style={styles.removePhoto}>
              <Text style={styles.removePhotoText}>사진 제거</Text>
            </TouchableOpacity>
          )}

          <TextInput
            style={[styles.input, styles.memoInput]}
            placeholder="한 줄 메모 (선택사항)"
            placeholderTextColor={COLORS.textMuted}
            value={memo}
            onChangeText={setMemo}
            maxLength={100}
            multiline
          />

          <Button
            label="직관 기록 저장하기 ⚾"
            onPress={save}
            fullWidth
            loading={loading}
          />
          <TouchableOpacity onPress={() => setStep('photo')} style={styles.skipBtn}>
            <Text style={styles.skipText}>사진 없이 저장</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Step: Done ───────────────────────────────────────────────────────────
  if (step === 'done') {
    const homeTeam = selectedGame ? TEAMS[selectedGame.homeTeamId] : null;
    const awayTeam = selectedGame ? TEAMS[selectedGame.awayTeamId] : null;
    const myTeamColor = TEAM_COLORS[myTeamId];

    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.doneScreen}>
          <Text style={styles.doneEmoji}>🎉</Text>
          <Text style={styles.doneTitle}>직관 기록 완료!</Text>
          {selectedGame && (
            <Text style={styles.doneGame}>
              {awayTeam?.emoji} {awayTeam?.shortName} vs {homeTeam?.shortName} {homeTeam?.emoji}
            </Text>
          )}
          <Text style={styles.doneStadium}>
            {selectedStadium?.shortName} · {seatSection}
          </Text>

          <View style={styles.doneActions}>
            <Button
              label="통계 보기"
              onPress={() => { router.replace('/(tabs)/profile'); }}
              fullWidth
            />
            <Button
              label="공유 카드 만들기"
              variant="secondary"
              onPress={() => { router.replace('/(tabs)/profile'); }}
              fullWidth
            />
            <Button
              label="홈으로"
              variant="ghost"
              onPress={() => router.replace('/(tabs)')}
              fullWidth
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return null;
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

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  locatingText: { fontSize: FONT.md, color: COLORS.textSecondary },

  list: { padding: SPACING.md, gap: SPACING.md },
  listNote: { fontSize: FONT.sm, color: COLORS.textMuted, fontWeight: '600' },
  manualBtn: { alignItems: 'center', padding: SPACING.md },
  manualBtnText: { fontSize: FONT.sm, color: COLORS.textMuted },

  sectionLabel: { fontSize: FONT.md, fontWeight: '700', color: COLORS.textSecondary },
  sectionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  sectionChipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sectionChipText: { fontSize: FONT.sm, color: COLORS.textSecondary, fontWeight: '600' },
  sectionChipTextSelected: { color: '#fff' },

  input: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.textPrimary, fontSize: FONT.md,
  },
  memoInput: { minHeight: 80, textAlignVertical: 'top' },

  photoPlaceholder: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 1,
    borderColor: COLORS.border, borderStyle: 'dashed', flexDirection: 'row', height: 140,
  },
  photoBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  photoBtnIcon: { fontSize: 28 },
  photoBtnText: { fontSize: FONT.sm, color: COLORS.textSecondary, fontWeight: '600' },
  photoDivider: { width: 1, backgroundColor: COLORS.border, marginVertical: 20 },
  photoPreview: { width: '100%', height: 200, borderRadius: RADIUS.lg },
  removePhoto: { alignItems: 'center' },
  removePhotoText: { fontSize: FONT.sm, color: COLORS.lose },

  skipBtn: { alignItems: 'center', paddingVertical: SPACING.sm },
  skipText: { fontSize: FONT.sm, color: COLORS.textMuted },

  doneScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: 16 },
  doneEmoji: { fontSize: 64 },
  doneTitle: { fontSize: FONT.xxxl, fontWeight: '900', color: COLORS.textPrimary },
  doneGame: { fontSize: FONT.lg, fontWeight: '700', color: COLORS.textSecondary },
  doneStadium: { fontSize: FONT.md, color: COLORS.textMuted },
  doneActions: { width: '100%', gap: SPACING.sm, marginTop: SPACING.lg },
});
