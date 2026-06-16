export type TeamId =
  | 'KIA' | 'SAMSUNG' | 'LG' | 'DOOSAN' | 'KT'
  | 'SSG' | 'NC' | 'LOTTE' | 'HANWHA' | 'KIWOOM';

export interface Team {
  id: TeamId;
  name: string;
  shortName: string;
  primaryColor: string;
  secondaryColor: string;
  emoji: string;
}

export interface Stadium {
  id: string;
  name: string;
  shortName: string;
  teamId: TeamId;
  lat: number;
  lng: number;
  sections: string[];
}

export type GameStatus = 'scheduled' | 'live' | 'final' | 'cancelled' | 'postponed';

export interface Game {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  homeTeamId: TeamId;
  awayTeamId: TeamId;
  stadiumId: string;
  homeScore?: number;
  awayScore?: number;
  status: GameStatus;
  homeStartingPitcher?: string;
  awayStartingPitcher?: string;
  attendance?: number;
}

export interface Visit {
  id: string;
  gameId: string;
  date: string;
  stadiumId: string;
  seatSection: string;
  photoUri?: string;
  memo?: string;
  myTeamId: TeamId;
  didMyTeamWin?: boolean;
  createdAt: string;
}

export interface VisitStats {
  total: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  stadiumVisits: Record<string, number>;
  teamVisits: Record<string, number>;
  homerWitnessed: number;
  streak: number;
  streakType: 'win' | 'lose' | 'none';
}

export interface FeedItem {
  id: string;
  userId: string;
  userName: string;
  userEmoji: string;
  visit: Visit;
  game: Game;
  likes: number;
  liked: boolean;
  comments: number;
  createdAt: string;
}

export interface ContentCard {
  id: string;
  title: string;
  body: string;
  tag: string;
  emoji: string;
  gameId?: string;
}

export interface User {
  id: string;
  name: string;
  emoji: string;
  favoriteTeamId: TeamId;
  createdAt: string;
}
