import React, { useMemo, useState } from 'react';
import { usePublicData } from '../../context/PublicDataContext';
import { 
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, 
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { Player } from '../../types';

// Custom Tooltip for Bar Charts
const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-800 p-3 border border-zinc-600 rounded-lg shadow-xl">
        <p className="text-base font-bold text-white">{label}</p>
        <p style={{ color: payload[0].payload.fill }}>
            {`${payload[0].name}: `}
            <span className="font-semibold">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

const StatBox = ({ label, value }: { label: string, value: string | number }) => (
    <div className="bg-zinc-800 p-4 rounded-lg text-center shadow-md transition-transform hover:scale-105">
        <p className="text-sm text-gray-400">{label}</p>
        <p className="text-3xl font-bold text-emerald-400">{value}</p>
    </div>
);

type SelectedPlayerData = {
    player: Player;
    stats: {
        gamesPlayed: number;
        goals: number;
        assists: number;
        dribbles: number;
        tackles: number;
        avgAI: string | number;
    };
    radarData: { subject: string; value: number, raw: number }[];
}

const PlayerStatsDetail: React.FC<{ data: SelectedPlayerData[] }> = ({ data }) => {
    const isComparison = data.length > 1;

    return (
        <div className="bg-zinc-700/50 p-6 rounded-lg shadow-lg mb-8 animate-fade-in">
             <h3 className="text-2xl font-bold mb-6 text-emerald-300 border-b border-emerald-500/50 pb-2">
                {isComparison ? `Comparing ${data[0].player.name} vs ${data[1].player.name}` : `Detailed Stats for ${data[0].player.name}`}
            </h3>
            <div className={`grid grid-cols-1 ${isComparison ? 'lg:grid-cols-2' : 'lg:grid-cols-1'} gap-8`}>
                {data.map((playerData, index) => (
                     <div key={playerData.player.id} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
                        <div className="lg:col-span-2 flex flex-col md:flex-row gap-6 items-center">
                            <img src={playerData.player.photoUrl} alt={playerData.player.name} className="w-32 h-32 md:w-48 md:h-48 rounded-full object-cover mx-auto md:mx-0 shadow-lg ring-4 ring-emerald-500/50 flex-shrink-0"/>
                            <div className="flex-grow w-full">
                                <p className="text-xs text-center text-gray-400 mb-2">Player skill profile.</p>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={playerData.radarData}>
                                            <defs>
                                                <linearGradient id={`radarGradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={index === 0 ? "#10b981" : "#f59e0b"} stopOpacity={0.8}/>
                                                    <stop offset="95%" stopColor={index === 0 ? "#10b981" : "#f59e0b"} stopOpacity={0.1}/>
                                                </linearGradient>
                                            </defs>
                                            <PolarGrid stroke="#3f3f46" />
                                            <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" />
                                            <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={5} stroke="#52525b" />
                                            <Radar name={playerData.player.name} dataKey="value" stroke={index === 0 ? "#34d399" : "#fbbf24"} fill={`url(#radarGradient-${index})`} fillOpacity={1} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46', borderRadius: '0.5rem' }}
                                                labelStyle={{ color: '#e4e4e7' }}
                                                formatter={(value, name, props) => [props.payload.raw, name.charAt(0).toUpperCase() + name.slice(1)]}
                                            />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
        
                        <div className="grid grid-cols-2 gap-4 content-start">
                            <StatBox label="Games Played" value={playerData.stats.gamesPlayed} />
                            <StatBox label="Avg AI Index" value={playerData.stats.avgAI} />
                            <StatBox label="Total Goals" value={playerData.stats.goals} />
                            <StatBox label="Total Assists" value={playerData.stats.assists} />
                            <StatBox label="Total Dribbles" value={playerData.stats.dribbles} />
                            <StatBox label="Total Defense" value={playerData.stats.tackles} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


const StatsDashboard: React.FC = () => {
  const { players, matches } = usePublicData();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [selectedPlayerId2, setSelectedPlayerId2] = useState<string>('');


  const statsData = useMemo(() => {
    return players.map(player => {
      const playerMatchStats = matches.flatMap(m => m.playerStats).filter(s => s.playerId === player.id);
      
      const totalGoals = playerMatchStats.reduce((acc, curr) => acc + curr.goals, 0);
      const totalAssists = playerMatchStats.reduce((acc, curr) => acc + curr.assists, 0);
      
      const totalAIIndex = playerMatchStats.reduce((acc, curr) => acc + curr.aiPerformanceIndex, 0);
      const avgAIIndex = playerMatchStats.length > 0 ? (totalAIIndex / playerMatchStats.length) : 0;

      return {
        id: player.id,
        name: player.name.split(' ')[0], // Short name for chart
        goals: totalGoals,
        assists: totalAssists,
        aiPerformance: parseFloat(avgAIIndex.toFixed(2))
      };
    });
  }, [players, matches]);
  
  const teamOverallMaxStat = useMemo(() => {
    let max = 0;
    players.forEach(player => {
        const playerMatchStats = matches.flatMap(m => m.playerStats).filter(s => s.playerId === player.id);
        const goals = playerMatchStats.reduce((acc, curr) => acc + curr.goals, 0);
        const assists = playerMatchStats.reduce((acc, curr) => acc + curr.assists, 0);
        const dribbles = playerMatchStats.reduce((acc, curr) => acc + curr.dribbles, 0);
        const tackles = playerMatchStats.reduce((acc, curr) => acc + curr.tackles, 0);
        const currentMax = Math.max(goals, assists, dribbles, tackles);
        if (currentMax > max) max = currentMax;
    });
    return Math.max(1, max); // Avoid division by zero
  }, [players, matches]);

  const calculatePlayerData = (playerIdStr: string): SelectedPlayerData | null => {
    if (!playerIdStr) return null;
    const playerId = parseInt(playerIdStr, 10);
    const player = players.find(p => p.id === playerId);
    if (!player) return null;

    const playerMatchStats = matches.flatMap(m => m.playerStats).filter(s => s.playerId === playerId);
    
    const gamesPlayed = playerMatchStats.length;
    const goals = playerMatchStats.reduce((acc, curr) => acc + curr.goals, 0);
    const assists = playerMatchStats.reduce((acc, curr) => acc + curr.assists, 0);
    const dribbles = playerMatchStats.reduce((acc, curr) => acc + curr.dribbles, 0);
    const tackles = playerMatchStats.reduce((acc, curr) => acc + curr.tackles, 0);
    const totalAI = playerMatchStats.reduce((acc, curr) => acc + curr.aiPerformanceIndex, 0);
    const avgAI = gamesPlayed > 0 ? (totalAI / gamesPlayed).toFixed(2) : 'N/A';
    
    const normalize = (value: number) => (teamOverallMaxStat > 0 ? (value / teamOverallMaxStat) * 100 : 0);

    const radarData = [
        { subject: 'Goals', value: normalize(goals), raw: goals },
        { subject: 'Assists', value: normalize(assists), raw: assists },
        { subject: 'Dribbles', value: normalize(dribbles), raw: dribbles },
        { subject: 'Defense', value: normalize(tackles), raw: tackles },
    ];

    return {
        player,
        stats: { gamesPlayed, goals, assists, dribbles, tackles, avgAI },
        radarData
    };
  }

  const selectedPlayersData = useMemo((): SelectedPlayerData[] => {
    const data1 = calculatePlayerData(selectedPlayerId);
    const data2 = calculatePlayerData(selectedPlayerId2);
    return [data1, data2].filter((d): d is SelectedPlayerData => d !== null);
  }, [selectedPlayerId, selectedPlayerId2, players, matches, teamOverallMaxStat]);

  const handleBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
        const playerId = data.activePayload[0].payload.id.toString();
        setSelectedPlayerId(playerId);
        setSelectedPlayerId2(''); // Reset comparison on new bar click
    }
  }

  const handlePlayer1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedPlayerId(e.target.value);
      if (e.target.value === selectedPlayerId2) {
          setSelectedPlayerId2(''); // Clear player 2 if same as player 1
      }
  }
  
  const handlePlayer2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedPlayerId2(e.target.value);
  }

  const topScorers = [...statsData].sort((a, b) => b.goals - a.goals).slice(0, 5);
  const topAssists = [...statsData].sort((a, b) => b.assists - a.assists).slice(0, 5);
  const topAI = [...statsData].sort((a, b) => b.aiPerformance - a.aiPerformance).slice(0, 5);
  
  const sortedPlayers = useMemo(() => players.sort((a, b) => a.name.localeCompare(b.name)), [players]);

  return (
    <div className="bg-zinc-800 p-6 rounded-lg shadow-xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 text-emerald-400 border-b-2 border-emerald-500 pb-2">Advanced Statistics</h2>
      
      <div className="mb-8 bg-zinc-900/50 p-4 rounded-lg">
        <label className="block text-lg font-medium text-gray-300 mb-2">
          View Individual Player Stats
        </label>
        <div className="flex flex-col md:flex-row gap-4">
            <select
              id="player-select-1"
              value={selectedPlayerId}
              onChange={handlePlayer1Change}
              className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition text-white"
            >
              <option value="">-- Select Player 1 --</option>
              {sortedPlayers.map(player => (
                <option key={player.id} value={player.id.toString()}>
                  {player.name}
                </option>
              ))}
            </select>
            <select
              id="player-select-2"
              value={selectedPlayerId2}
              onChange={handlePlayer2Change}
              className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 transition text-white disabled:bg-zinc-800 disabled:text-gray-500"
              disabled={!selectedPlayerId}
            >
              <option value="">-- Select Player 2 (for comparison) --</option>
              {sortedPlayers.filter(p => p.id !== parseInt(selectedPlayerId)).map(player => (
                <option key={player.id} value={player.id.toString()}>
                  {player.name}
                </option>
              ))}
            </select>
        </div>
      </div>

      {selectedPlayersData.length > 0 && <PlayerStatsDetail data={selectedPlayersData} />}

      <div className="mt-8">
        <h3 className="text-2xl font-bold mb-4 text-emerald-300">Team Leaderboards</h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <ChartCard title="Top Scorers" data={topScorers} dataKey="goals" color="#10b981" onClick={handleBarClick} />
          <ChartCard title="Top Assists" data={topAssists} dataKey="assists" color="#f59e0b" onClick={handleBarClick} />
          <div className="xl:col-span-2">
            <ChartCard title="Top AI Performance Index" data={topAI} dataKey="aiPerformance" color="#6366f1" onClick={handleBarClick} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChartCardProps {
    title: string;
    data: any[];
    dataKey: string;
    color: string;
    onClick: (data: any) => void;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, data, dataKey, color, onClick }) => {
    const gradientId = `color-${dataKey}`;
    return (
        <div className="bg-zinc-700/50 p-4 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4 text-center text-white">{title}</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }} onClick={onClick}>
                         <defs>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
                                <stop offset="95%" stopColor={color} stopOpacity={0.2}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                        <XAxis dataKey="name" stroke="#a1a1aa" />
                        <YAxis stroke="#a1a1aa" />
                        <Tooltip
                            content={<CustomBarTooltip />}
                            cursor={{fill: 'rgba(63, 63, 70, 0.6)'}}
                        />
                        <Legend wrapperStyle={{ color: '#e4e4e7' }} />
                        <Bar dataKey={dataKey} fill={`url(#${gradientId})`} name={dataKey.charAt(0).toUpperCase() + dataKey.slice(1)} radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default StatsDashboard;