export interface Player {
  id: number;
  name: string;
  position: string;
  photoUrl: string;
  bio: string;
  status: 'active' | 'injured' | 'loaned';
}

export interface PlayerMatchStats {
  playerId: number;
  goals: number;
  assists: number;
  dribbles: number;
  tackles: number;
  aiPerformanceIndex: number;
}

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'yellow_card' | 'red_card';
  team: 'home' | 'opponent';
  playerName: string;
  assistantName?: string;
}

export interface Match {
  id: number;
  opponent: string;
  date: string;
  homeScore: number;
  awayScore: number;
  isLive: boolean;
  events: MatchEvent[];
  playerStats: PlayerMatchStats[];
  participatingPlayerIds: number[];
  homeLogoUrl?: string;
  opponentLogoUrl?: string;
}

export interface NewsArticle {
  id: number;
  title: string;
  content: string;
  timestamp: string;
  imageUrl?: string;
}

export interface TeamDataBundle {
    teamName: string;
    players: Player[];
    matches: Match[];
    news: NewsArticle[];
    gallery: string[];
}