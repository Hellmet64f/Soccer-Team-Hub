import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Player, Match, NewsArticle, PlayerMatchStats, TeamDataBundle } from '../types';
import { INITIAL_PLAYERS, INITIAL_MATCHES, INITIAL_NEWS, INITIAL_GALLERY, AI_PERFORMANCE_WEIGHTS, INITIAL_TEAM_NAME } from '../constants';

interface TeamDataContextType {
  teamName: string;
  players: Player[];
  matches: Match[];
  news: NewsArticle[];
  gallery: string[];
  updateTeamName: (name: string) => void;
  addPlayer: (player: Omit<Player, 'id'>) => void;
  updatePlayer: (player: Player) => void;
  deletePlayer: (playerId: number) => void;
  addNewsArticle: (article: Omit<NewsArticle, 'id' | 'timestamp'>) => void;
  deleteNewsArticle: (articleId: number) => void;
  addMatch: (match: Omit<Match, 'id' | 'homeScore' | 'awayScore' | 'isLive' | 'events' | 'playerStats' | 'participatingPlayerIds'>) => void;
  deleteMatch: (matchId: number) => void;
  updateMatchData: (matchId: number, playerStats: PlayerMatchStats[], events: Match['events']) => void;
  updatePlayerStatsForMatch: (playerId: number, matchId: number, newStats: { dribbles: number; tackles: number }) => void;
  addGalleryImage: (imageUrl: string) => void;
  deleteGalleryImage: (imageUrl: string) => void;
  getTeamDataAsJson: () => string;
  loadTeamData: (data: TeamDataBundle) => void;
}

const TeamDataContext = createContext<TeamDataContextType | undefined>(undefined);

export const TeamDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [teamName, setTeamName] = useState<string>(INITIAL_TEAM_NAME);
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);
  const [gallery, setGallery] = useState<string[]>(INITIAL_GALLERY);

  const updateTeamName = (name: string) => {
    setTeamName(name);
  };

  const addPlayer = (playerData: Omit<Player, 'id'>) => {
    setPlayers(prev => [...prev, { ...playerData, id: Date.now() }]);
  };

  const updatePlayer = (updatedPlayer: Player) => {
    setPlayers(prev => prev.map(p => p.id === updatedPlayer.id ? updatedPlayer : p));
  };
  
  const deletePlayer = (playerId: number) => {
      setPlayers(prev => prev.filter(p => p.id !== playerId));
  }

  const addNewsArticle = (articleData: Omit<NewsArticle, 'id' | 'timestamp'>) => {
    const newArticle: NewsArticle = {
      ...articleData,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    };
    setNews(prev => [newArticle, ...prev]);
  };
  
  const deleteNewsArticle = (articleId: number) => {
      setNews(prev => prev.filter(a => a.id !== articleId));
  }
  
  const addMatch = (matchData: Omit<Match, 'id' | 'homeScore' | 'awayScore' | 'isLive' | 'events' | 'playerStats' | 'participatingPlayerIds'>) => {
    const newMatch: Match = {
        ...matchData,
        id: Date.now(),
        homeScore: 0,
        awayScore: 0,
        isLive: false,
        events: [],
        playerStats: [],
        participatingPlayerIds: []
    };
    setMatches(prev => [newMatch, ...prev]);
  }

  const deleteMatch = (matchId: number) => {
      setMatches(prev => prev.filter(m => m.id !== matchId));
  }

  const updateMatchData = (matchId: number, newPlayerStats: PlayerMatchStats[], newEvents: Match['events']) => {
    setMatches(prev =>
      prev.map(match => {
        if (match.id === matchId) {
          const homeScore = newEvents.filter(e => e.type === 'goal' && e.team === 'home').length;
          const awayScore = newEvents.filter(e => e.type === 'goal' && e.team === 'opponent').length;
          const participatingPlayerIds = newPlayerStats.map(s => s.playerId);
          return { ...match, playerStats: newPlayerStats, events: newEvents, homeScore, awayScore, participatingPlayerIds };
        }
        return match;
      })
    );
  };
  
  const updatePlayerStatsForMatch = (playerId: number, matchId: number, newStats: { dribbles: number; tackles: number }) => {
    setMatches(prevMatches => 
        prevMatches.map(match => {
            if (match.id === matchId) {
                const updatedPlayerStats = match.playerStats.map(stat => {
                    if (stat.playerId === playerId) {
                        const updatedStat = {
                            ...stat,
                            dribbles: newStats.dribbles,
                            tackles: newStats.tackles,
                        };
                        // Recalculate AI index
                        const aiPerformanceIndex =
                            updatedStat.goals * AI_PERFORMANCE_WEIGHTS.goal +
                            updatedStat.assists * AI_PERFORMANCE_WEIGHTS.assist +
                            updatedStat.dribbles * AI_PERFORMANCE_WEIGHTS.dribble +
                            updatedStat.tackles * AI_PERFORMANCE_WEIGHTS.tackle;
                        
                        return { ...updatedStat, aiPerformanceIndex: parseFloat(aiPerformanceIndex.toFixed(2)) };
                    }
                    return stat;
                });
                return { ...match, playerStats: updatedPlayerStats };
            }
            return match;
        })
    );
  };

  const addGalleryImage = (imageUrl: string) => {
      setGallery(prev => [imageUrl, ...prev]);
  }
  
  const deleteGalleryImage = (imageUrl: string) => {
      setGallery(prev => prev.filter(url => url !== imageUrl));
  }
  
  const getTeamDataAsJson = () => {
      const data = {
          teamName,
          players,
          matches,
          news,
          gallery,
      };
      return JSON.stringify(data, null, 2);
  };
  
  const loadTeamData = (data: TeamDataBundle) => {
      setTeamName(data.teamName || INITIAL_TEAM_NAME);
      setPlayers(data.players || []);
      setMatches(data.matches || []);
      setNews(data.news || []);
      setGallery(data.gallery || []);
  };

  return (
    <TeamDataContext.Provider value={{ 
        teamName, players, matches, news, gallery, 
        updateTeamName,
        addPlayer, updatePlayer, deletePlayer, 
        addNewsArticle, deleteNewsArticle,
        addMatch, deleteMatch,
        updateMatchData, 
        updatePlayerStatsForMatch,
        addGalleryImage, deleteGalleryImage,
        getTeamDataAsJson,
        loadTeamData
    }}>
      {children}
    </TeamDataContext.Provider>
  );
};

export const useTeamData = () => {
  const context = useContext(TeamDataContext);
  if (context === undefined) {
    throw new Error('useTeamData must be used within a TeamDataProvider');
  }
  return context;
};
