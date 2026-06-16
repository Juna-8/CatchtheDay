/**
 * KBO 데이터 레이어
 *
 * MVP: 목업 데이터로 동작. 이후 스포츠투아이 API 또는 합법적 크롤링으로 교체 예정.
 * 실제 연동 시 이 파일의 함수 구현부만 교체하면 됨.
 */
import { Game, Stadium, Team, TeamId, ContentCard } from './types';

export const TEAMS: Record<TeamId, Team> = {
  KIA:     { id: 'KIA',     name: 'KIA 타이거즈',  shortName: 'KIA',     primaryColor: '#EA0029', secondaryColor: '#05141F', emoji: '🐯' },
  SAMSUNG: { id: 'SAMSUNG', name: '삼성 라이온즈',  shortName: '삼성',    primaryColor: '#074CA1', secondaryColor: '#C0C0C0', emoji: '🦁' },
  LG:      { id: 'LG',      name: 'LG 트윈스',     shortName: 'LG',      primaryColor: '#C30452', secondaryColor: '#000000', emoji: '⚡' },
  DOOSAN:  { id: 'DOOSAN',  name: '두산 베어스',    shortName: '두산',    primaryColor: '#131230', secondaryColor: '#E80013', emoji: '🐻' },
  KT:      { id: 'KT',      name: 'KT 위즈',       shortName: 'KT',      primaryColor: '#E6002D', secondaryColor: '#231F20', emoji: '🧙' },
  SSG:     { id: 'SSG',     name: 'SSG 랜더스',    shortName: 'SSG',     primaryColor: '#CE0E2D', secondaryColor: '#000000', emoji: '🚀' },
  NC:      { id: 'NC',      name: 'NC 다이노스',   shortName: 'NC',      primaryColor: '#071D36', secondaryColor: '#BFD050', emoji: '🦕' },
  LOTTE:   { id: 'LOTTE',   name: '롯데 자이언츠',  shortName: '롯데',   primaryColor: '#041E42', secondaryColor: '#D60026', emoji: '⚾' },
  HANWHA:  { id: 'HANWHA',  name: '한화 이글스',   shortName: '한화',    primaryColor: '#F37321', secondaryColor: '#002D62', emoji: '🦅' },
  KIWOOM:  { id: 'KIWOOM',  name: '키움 히어로즈',  shortName: '키움',   primaryColor: '#570514', secondaryColor: '#C8A857', emoji: '🦸' },
};

export const STADIUMS: Stadium[] = [
  { id: 'gwangju', name: '광주-기아 챔피언스 필드', shortName: '광주', teamId: 'KIA',     lat: 35.1685, lng: 126.8892, sections: ['1루 내야', '3루 내야', '외야', '중앙 외야', 'VIP', '테이블석'] },
  { id: 'daegu',   name: '대구 삼성 라이온즈 파크', shortName: '대구', teamId: 'SAMSUNG', lat: 35.8411, lng: 128.6816, sections: ['1루 내야', '3루 내야', '외야 응원석', '좌측 외야', '우측 외야', '프리미엄석'] },
  { id: 'jamsil',  name: '잠실 야구장',            shortName: '잠실', teamId: 'LG',      lat: 37.5121, lng: 127.0712, sections: ['1루 내야', '3루 내야', '좌익 응원석', '우익 외야', '중앙 외야', '외야 커플석', '프리미엄'] },
  { id: 'suwon',   name: '수원 KT 위즈 파크',      shortName: '수원', teamId: 'KT',      lat: 37.2998, lng: 127.0078, sections: ['1루 내야', '3루 내야', '좌익 외야', '우익 외야', '응원석'] },
  { id: 'incheon', name: '인천 SSG 랜더스 필드',   shortName: '인천', teamId: 'SSG',     lat: 37.4370, lng: 126.6930, sections: ['1루 내야', '3루 내야', '외야', '응원석', 'SKY박스', '테이블석'] },
  { id: 'changwon',name: '창원 NC 파크',           shortName: '창원', teamId: 'NC',      lat: 35.2225, lng: 128.5816, sections: ['1루 내야', '3루 내야', '좌익 외야', '우익 외야', '응원석', '익사이팅석'] },
  { id: 'busan',   name: '사직 야구장',            shortName: '사직', teamId: 'LOTTE',   lat: 35.1935, lng: 129.0613, sections: ['1루 내야', '3루 내야', '외야 1루', '외야 3루', '응원석'] },
  { id: 'daejeon', name: '한화생명 이글스 파크',    shortName: '대전', teamId: 'HANWHA',  lat: 36.3173, lng: 127.4290, sections: ['1루 내야', '3루 내야', '외야', '응원석', 'VIP'] },
  { id: 'gocheok', name: '고척 스카이돔',           shortName: '고척', teamId: 'KIWOOM',  lat: 37.4982, lng: 126.8671, sections: ['1루 내야', '3루 내야', '외야', '응원석', '스카이박스'] },
];

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

export const MOCK_GAMES: Game[] = [
  // 오늘 경기
  { id: 'g001', date: fmt(today), time: '18:30', homeTeamId: 'LG', awayTeamId: 'KIA', stadiumId: 'jamsil', homeScore: 3, awayScore: 2, status: 'final', homeStartingPitcher: '엔스', awayStartingPitcher: '양현종', attendance: 24300 },
  { id: 'g002', date: fmt(today), time: '18:30', homeTeamId: 'SSG', awayTeamId: 'NC', stadiumId: 'incheon', homeScore: 5, awayScore: 1, status: 'final', homeStartingPitcher: '김광현', awayStartingPitcher: '루친스키', attendance: 18700 },
  { id: 'g003', date: fmt(today), time: '18:30', homeTeamId: 'LOTTE', awayTeamId: 'SAMSUNG', stadiumId: 'busan', homeScore: 4, awayScore: 6, status: 'final', homeStartingPitcher: '박세웅', awayStartingPitcher: '원태인', attendance: 19200 },
  { id: 'g004', date: fmt(today), time: '18:30', homeTeamId: 'HANWHA', awayTeamId: 'DOOSAN', stadiumId: 'daejeon', homeScore: 2, awayScore: 2, status: 'final', homeStartingPitcher: '문동주', awayStartingPitcher: '곽빈', attendance: 11400 },
  { id: 'g005', date: fmt(today), time: '18:30', homeTeamId: 'KIWOOM', awayTeamId: 'KT', stadiumId: 'gocheok', homeScore: 7, awayScore: 3, status: 'final', homeStartingPitcher: '안우진', awayStartingPitcher: '고영표', attendance: 15600 },

  // 내일 경기
  { id: 'g011', date: fmt(addDays(today, 1)), time: '18:30', homeTeamId: 'KIA', awayTeamId: 'LG', stadiumId: 'gwangju', status: 'scheduled', homeStartingPitcher: '네일', awayStartingPitcher: '임찬규' },
  { id: 'g012', date: fmt(addDays(today, 1)), time: '18:30', homeTeamId: 'NC', awayTeamId: 'SSG', stadiumId: 'changwon', status: 'scheduled', homeStartingPitcher: '에스파다', awayStartingPitcher: '오원석' },
  { id: 'g013', date: fmt(addDays(today, 1)), time: '18:30', homeTeamId: 'SAMSUNG', awayTeamId: 'HANWHA', stadiumId: 'daegu', status: 'scheduled', homeStartingPitcher: '뷰캐넌', awayStartingPitcher: '김서현' },
  { id: 'g014', date: fmt(addDays(today, 1)), time: '18:30', homeTeamId: 'DOOSAN', awayTeamId: 'LOTTE', stadiumId: 'jamsil', status: 'scheduled', homeStartingPitcher: '박치국', awayStartingPitcher: '스트라이링' },
  { id: 'g015', date: fmt(addDays(today, 1)), time: '18:30', homeTeamId: 'KT', awayTeamId: 'KIWOOM', stadiumId: 'suwon', status: 'scheduled', homeStartingPitcher: '웨스', awayStartingPitcher: '하영민' },

  // 모레 경기
  { id: 'g021', date: fmt(addDays(today, 2)), time: '14:00', homeTeamId: 'LG', awayTeamId: 'KIA', stadiumId: 'jamsil', status: 'scheduled' },
  { id: 'g022', date: fmt(addDays(today, 2)), time: '14:00', homeTeamId: 'SSG', awayTeamId: 'NC', stadiumId: 'incheon', status: 'scheduled' },
  { id: 'g023', date: fmt(addDays(today, 2)), time: '14:00', homeTeamId: 'SAMSUNG', awayTeamId: 'HANWHA', stadiumId: 'daegu', status: 'scheduled' },

  // 어제 경기
  { id: 'g031', date: fmt(addDays(today, -1)), time: '18:30', homeTeamId: 'KIA', awayTeamId: 'SSG', stadiumId: 'gwangju', homeScore: 8, awayScore: 3, status: 'final', homeStartingPitcher: '양현종', awayStartingPitcher: '김광현', attendance: 21000 },
  { id: 'g032', date: fmt(addDays(today, -1)), time: '18:30', homeTeamId: 'LOTTE', awayTeamId: 'NC', stadiumId: 'busan', homeScore: 2, awayScore: 4, status: 'final', homeStartingPitcher: '박세웅', awayStartingPitcher: '루친스키', attendance: 17800 },
];

export const CONTENT_CARDS: ContentCard[] = [
  {
    id: 'c001',
    title: '인필드 플라이가 뭐야?',
    body: '주자가 1·2루 또는 만루일 때, 내야수가 쉽게 잡을 수 있는 플라이볼을 치면 타자는 자동으로 아웃이에요. 내야수가 일부러 놓쳐서 더블플레이를 노리는 걸 막기 위한 규칙이에요.',
    tag: '규칙',
    emoji: '⚾',
  },
  {
    id: 'c002',
    title: '스트라이크존이 뭐야?',
    body: '투수가 공을 던졌을 때 타자의 겨드랑이와 무릎 사이, 홈플레이트 위를 통과하면 스트라이크예요. 스트라이크 3개면 삼진 아웃!',
    tag: '규칙',
    emoji: '🎯',
  },
  {
    id: 'c003',
    title: '오늘 왜 원태인이 중요한가?',
    body: '삼성 에이스 원태인은 시즌 평균자책점 2.8로 KBO 최상위권. 오늘 롯데전 선발로 나오면 구속보다 변화구 제구력을 주목하세요. 슬라이더가 일품이에요.',
    tag: '관전 포인트',
    emoji: '🔥',
    gameId: 'g003',
  },
  {
    id: 'c004',
    title: '야구의 포지션 9가지',
    body: '투수(1), 포수(2), 1루수(3), 2루수(4), 3루수(5), 유격수(6), 좌익수(7), 중견수(8), 우익수(9). 번호는 기록지에서 자주 써요!',
    tag: '기초 상식',
    emoji: '📋',
  },
  {
    id: 'c005',
    title: '응원가는 언제 불러?',
    body: '내 팀 타자가 타석에 들어서면 그 선수의 응원가를 불러요. 투수가 삼진을 잡으면 응원단이 신나는 음악을 틀어주죠. 처음엔 몰라도 괜찮아요, 옆 사람 따라 하면 돼요!',
    tag: '야구 문화',
    emoji: '🎵',
  },
  {
    id: 'c006',
    title: '직관 vs 티비 야구 차이',
    body: '직관의 묘미는 경기 중에도 일어나는 일들이에요. 내야 수비 포지셔닝, 사인 교환, 응원단 퍼포먼스, 그리고 7회 공격 전 행운의 풍선 날리기! TV에선 안 보여요.',
    tag: '야구 문화',
    emoji: '🏟️',
  },
];

export function getGameById(id: string): Game | undefined {
  return MOCK_GAMES.find(g => g.id === id);
}

export function getGamesByDate(date: string): Game[] {
  return MOCK_GAMES.filter(g => g.date === date);
}

export function getStadiumById(id: string): Stadium | undefined {
  return STADIUMS.find(s => s.id === id);
}

export function getNearestStadium(lat: number, lng: number): Stadium | null {
  let nearest: Stadium | null = null;
  let minDist = Infinity;
  for (const stadium of STADIUMS) {
    const dist = Math.sqrt(
      Math.pow(stadium.lat - lat, 2) + Math.pow(stadium.lng - lng, 2)
    );
    if (dist < minDist) {
      minDist = dist;
      nearest = stadium;
    }
  }
  // 약 5km(위도/경도 약 0.045도) 이내만 인식
  return minDist < 0.045 ? nearest : null;
}

export function getTodayGames(): Game[] {
  return getGamesByDate(fmt(new Date()));
}

export function getUpcomingGames(days = 7): Game[] {
  const result: Game[] = [];
  for (let i = 0; i <= days; i++) {
    result.push(...getGamesByDate(fmt(addDays(new Date(), i))));
  }
  return result;
}

export function getGameResult(game: Game, myTeamId: TeamId): 'win' | 'lose' | 'draw' | null {
  if (game.status !== 'final' || game.homeScore === undefined || game.awayScore === undefined) return null;
  const isHome = game.homeTeamId === myTeamId;
  const isAway = game.awayTeamId === myTeamId;
  if (!isHome && !isAway) return null;
  if (game.homeScore === game.awayScore) return 'draw';
  const homeWon = game.homeScore > game.awayScore;
  return (isHome && homeWon) || (isAway && !homeWon) ? 'win' : 'lose';
}
