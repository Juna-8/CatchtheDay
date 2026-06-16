import AsyncStorage from '@react-native-async-storage/async-storage';
import { Visit, User, VisitStats, TeamId } from './types';
import { getGameById } from './kbo-data';

const KEYS = {
  VISITS: 'visits',
  USER: 'user',
  FEED_LIKES: 'feed_likes',
};

// ─── User ───────────────────────────────────────────────────────────────────

export async function getUser(): Promise<User | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveUser(user: User): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER);
}

// ─── Visits ─────────────────────────────────────────────────────────────────

export async function getVisits(): Promise<Visit[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.VISITS);
    const visits: Visit[] = raw ? JSON.parse(raw) : [];
    return visits.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function saveVisit(visit: Visit): Promise<void> {
  const visits = await getVisits();
  const idx = visits.findIndex(v => v.id === visit.id);
  if (idx >= 0) {
    visits[idx] = visit;
  } else {
    visits.unshift(visit);
  }
  await AsyncStorage.setItem(KEYS.VISITS, JSON.stringify(visits));
}

export async function deleteVisit(id: string): Promise<void> {
  const visits = await getVisits();
  const filtered = visits.filter(v => v.id !== id);
  await AsyncStorage.setItem(KEYS.VISITS, JSON.stringify(filtered));
}

export function computeStats(visits: Visit[], myTeamId: TeamId): VisitStats {
  const stats: VisitStats = {
    total: visits.length,
    wins: 0,
    losses: 0,
    draws: 0,
    winRate: 0,
    stadiumVisits: {},
    teamVisits: {},
    homerWitnessed: 0,
    streak: 0,
    streakType: 'none',
  };

  let streak = 0;
  let streakType: 'win' | 'lose' | 'none' = 'none';

  const sorted = [...visits].sort((a, b) => b.date.localeCompare(a.date));

  for (const visit of sorted) {
    // stadium count
    stats.stadiumVisits[visit.stadiumId] = (stats.stadiumVisits[visit.stadiumId] ?? 0) + 1;

    // team visit count from game
    const game = getGameById(visit.gameId);
    if (game) {
      [game.homeTeamId, game.awayTeamId].forEach(t => {
        stats.teamVisits[t] = (stats.teamVisits[t] ?? 0) + 1;
      });
    }

    if (visit.didMyTeamWin === true) {
      stats.wins++;
    } else if (visit.didMyTeamWin === false) {
      stats.losses++;
    } else {
      stats.draws++;
    }
  }

  const decided = stats.wins + stats.losses;
  stats.winRate = decided > 0 ? Math.round((stats.wins / decided) * 100) : 0;

  // streak calculation
  for (const visit of sorted) {
    if (visit.didMyTeamWin === undefined) continue;
    const type = visit.didMyTeamWin ? 'win' : 'lose';
    if (streak === 0) {
      streakType = type;
      streak = 1;
    } else if (type === streakType) {
      streak++;
    } else {
      break;
    }
  }
  stats.streak = streak;
  stats.streakType = streakType;

  return stats;
}

// ─── Feed Likes ──────────────────────────────────────────────────────────────

export async function getLikedIds(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FEED_LIKES);
    const arr: string[] = raw ? JSON.parse(raw) : [];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

export async function toggleLike(id: string): Promise<boolean> {
  const liked = await getLikedIds();
  if (liked.has(id)) {
    liked.delete(id);
  } else {
    liked.add(id);
  }
  await AsyncStorage.setItem(KEYS.FEED_LIKES, JSON.stringify([...liked]));
  return liked.has(id);
}
