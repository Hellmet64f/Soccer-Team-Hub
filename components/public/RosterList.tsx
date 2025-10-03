import React from 'react';
import { usePublicData } from '../../context/PublicDataContext';
import { Player } from '../../types';

const RosterList: React.FC = () => {
  const { players, matches } = usePublicData();

  const getAverageAIPerformance = (playerId: number) => {
    const playerMatchStats = matches.flatMap(m => m.playerStats).filter(s => s.playerId === playerId);
    if (playerMatchStats.length === 0) return 'N/A';
    const totalIndex = playerMatchStats.reduce((acc, curr) => acc + curr.aiPerformanceIndex, 0);
    return (totalIndex / playerMatchStats.length).toFixed(2);
  };
  
  const getPlayerStats = (playerId: number) => {
      const allStats = matches.flatMap(m => m.playerStats).filter(s => s.playerId === playerId);
      const totalGoals = allStats.reduce((sum, s) => sum + s.goals, 0);
      const totalAssists = allStats.reduce((sum, s) => sum + s.assists, 0);
      return { totalGoals, totalAssists, gamesPlayed: allStats.length };
  }

  return (
    <div className="bg-zinc-800 p-6 rounded-lg shadow-xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 text-emerald-400 border-b-2 border-emerald-500 pb-2">Team Roster</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {players.map((player) => (
          <PlayerCard key={player.id} player={player} aiIndex={getAverageAIPerformance(player.id)} stats={getPlayerStats(player.id)} />
        ))}
      </div>
    </div>
  );
};


interface PlayerCardProps {
    player: Player;
    aiIndex: string;
    stats: { totalGoals: number; totalAssists: number, gamesPlayed: number };
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, aiIndex, stats }) => {
    const statusColor = {
        active: 'bg-green-500',
        injured: 'bg-red-500',
        loaned: 'bg-yellow-500'
    };

    return (
        <div className="bg-zinc-700/50 rounded-lg shadow-lg overflow-hidden transition-all duration-300 group ring-1 ring-transparent hover:ring-emerald-500">
            <div className="relative">
                <img src={player.photoUrl} alt={player.name} className="w-full h-56 object-cover" />
                <div className={`absolute top-2 right-2 px-2 py-1 text-xs font-bold text-white rounded-full ${statusColor[player.status]}`}>{player.status}</div>
                <div className="absolute bottom-0 left-0 bg-black/60 p-2 w-full">
                    <h3 className="text-xl font-bold text-white">{player.name}</h3>
                    <p className="text-sm text-emerald-300">{player.position}</p>
                </div>
            </div>
            <div className="p-4">
                <p className="text-sm text-gray-300 mb-4 h-16 overflow-y-auto">{player.bio}</p>
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-xs text-gray-400">AI Index</p>
                        <p className="text-2xl font-bold text-emerald-400">{aiIndex}</p>
                    </div>
                     <div>
                        <p className="text-xs text-gray-400">Games Played</p>
                        <p className="text-2xl font-bold text-white">{stats.gamesPlayed}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Goals</p>
                        <p className="text-2xl font-bold text-white">{stats.totalGoals}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Assists</p>
                        <p className="text-2xl font-bold text-white">{stats.totalAssists}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RosterList;