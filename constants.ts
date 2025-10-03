import { Player, Match, NewsArticle } from './types';

export const AI_PERFORMANCE_WEIGHTS = {
  goal: 0.10,
  assist: 0.5,
  dribble: 0.3,
  tackle: 0.4,
};

export const INITIAL_TEAM_NAME = "F.C. Águia Dourada";

export const INITIAL_PLAYERS: Player[] = [];

export const INITIAL_MATCHES: Match[] = [];

export const INITIAL_NEWS: NewsArticle[] = [];

export const INITIAL_GALLERY: string[] = [];