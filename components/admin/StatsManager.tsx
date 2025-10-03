import React, { useState, useMemo } from 'react';
import { useTeamData } from '../../context/TeamDataContext';

const StatsManager: React.FC = () => {
    const { players, matches, updatePlayerStatsForMatch } = useTeamData();

    // State for the correction form
    const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
    const [selectedMatchId, setSelectedMatchId] = useState<string>('');
    const [editableStats, setEditableStats] = useState<{ dribbles: number; tackles: number }>({ dribbles: 0, tackles: 0 });

    const aggregateStats = useMemo(() => {
        const statsMap = new Map<number, { games: number, goals: number, assists: number, dribbles: number, tackles: number }>();
        players.forEach(p => statsMap.set(p.id, { games: 0, goals: 0, assists: 0, dribbles: 0, tackles: 0 }));

        matches.forEach(match => {
            match.playerStats.forEach(stat => {
                const current = statsMap.get(stat.playerId);
                if (current) {
                    statsMap.set(stat.playerId, {
                        games: current.games + 1,
                        goals: current.goals + stat.goals,
                        assists: current.assists + stat.assists,
                        dribbles: current.dribbles + stat.dribbles,
                        tackles: current.tackles + stat.tackles,
                    });
                }
            });
        });
        return statsMap;
    }, [players, matches]);

    const handlePlayerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedPlayerId(e.target.value);
        setSelectedMatchId(''); // Reset match selection
        setEditableStats({ dribbles: 0, tackles: 0 });
    };

    const handleMatchChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const matchId = e.target.value;
        setSelectedMatchId(matchId);
        if (matchId && selectedPlayerId) {
            const match = matches.find(m => m.id === Number(matchId));
            const playerStat = match?.playerStats.find(s => s.playerId === Number(selectedPlayerId));
            if (playerStat) {
                setEditableStats({ dribbles: playerStat.dribbles, tackles: playerStat.tackles });
            } else {
                setEditableStats({ dribbles: 0, tackles: 0 });
            }
        }
    };
    
    const handleStatInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableStats(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    };

    const handleCorrectionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedPlayerId && selectedMatchId) {
            updatePlayerStatsForMatch(Number(selectedPlayerId), Number(selectedMatchId), editableStats);
            alert('Stats updated successfully!');
        } else {
            alert('Please select a player and a match.');
        }
    };

    const matchesForSelectedPlayer = useMemo(() => {
        if (!selectedPlayerId) return [];
        return matches.filter(match => match.participatingPlayerIds.includes(Number(selectedPlayerId)))
                      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [selectedPlayerId, matches]);

    const sortedPlayers = useMemo(() => [...players].sort((a,b) => a.name.localeCompare(b.name)), [players]);

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold mb-6 text-emerald-400">Statistics Management</h2>
            
            <div className="bg-zinc-900 p-6 rounded-lg shadow-lg mb-8">
                <h3 className="text-xl font-semibold mb-4">Overall Player Statistics</h3>
                <div className="overflow-x-auto max-h-[400px]">
                    <table className="w-full text-left">
                        <thead className="bg-zinc-800 text-gray-400 uppercase text-sm sticky top-0">
                            <tr>
                                <th className="p-3">Player</th>
                                <th className="p-3 text-center">Games</th>
                                <th className="p-3 text-center">Goals</th>
                                <th className="p-3 text-center">Assists</th>
                                <th className="p-3 text-center">Dribbles</th>
                                <th className="p-3 text-center">Defense</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedPlayers.map(player => {
                                const stats = aggregateStats.get(player.id);
                                return (
                                    <tr key={player.id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                                        <td className="p-3 font-medium flex items-center gap-3">
                                            <img src={player.photoUrl} alt={player.name} className="w-8 h-8 rounded-full object-cover" />
                                            {player.name}
                                        </td>
                                        <td className="p-3 text-center">{stats?.games}</td>
                                        <td className="p-3 text-center">{stats?.goals}</td>
                                        <td className="p-3 text-center">{stats?.assists}</td>
                                        <td className="p-3 text-center">{stats?.dribbles}</td>
                                        <td className="p-3 text-center">{stats?.tackles}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Stat Correction</h3>
                <p className="text-gray-400 text-sm mb-4">
                    Correct non-event based stats (Dribbles, Defense) for a specific player in a specific match. Goals and assists are calculated from match events and cannot be changed here.
                </p>
                <form onSubmit={handleCorrectionSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Player</label>
                            <select value={selectedPlayerId} onChange={handlePlayerChange} className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition">
                                <option value="">-- Select a Player --</option>
                                {sortedPlayers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Match</label>
                            <select value={selectedMatchId} onChange={handleMatchChange} disabled={!selectedPlayerId} className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition disabled:opacity-50">
                                <option value="">-- Select a Match --</option>
                                {matchesForSelectedPlayer.map(m => <option key={m.id} value={m.id}>vs {m.opponent} on {new Date(m.date).toLocaleDateString()}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Dribbles</label>
                            <input type="number" name="dribbles" value={editableStats.dribbles} onChange={handleStatInputChange} disabled={!selectedMatchId} className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 text-center disabled:opacity-50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Defense</label>
                            <input type="number" name="tackles" value={editableStats.tackles} onChange={handleStatInputChange} disabled={!selectedMatchId} className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 text-center disabled:opacity-50" />
                        </div>
                    </div>
                    <div>
                         <button type="submit" disabled={!selectedMatchId} className="w-full py-3 bg-emerald-600 rounded-md hover:bg-emerald-500 font-bold transition disabled:bg-zinc-600 disabled:cursor-not-allowed">
                            Save Correction
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StatsManager;
