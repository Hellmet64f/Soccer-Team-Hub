import React, { useState, useEffect, useMemo } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { Match, Player, PlayerMatchStats, MatchEvent } from '../../types';
import { AI_PERFORMANCE_WEIGHTS } from '../../constants';
import { Trash2, Goal, PlusCircle } from 'lucide-react';
import ConfirmationModal from '../shared/ConfirmationModal';

interface EditableMatchStats {
  dribbles: number;
  tackles: number;
  isParticipant: boolean;
}

const MatchDataManager: React.FC = () => {
  const { matches, players, updateMatchData } = useTeamData();
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(matches[0]?.id || null);
  const [matchStats, setMatchStats] = useState<Map<number, EditableMatchStats>>(new Map());
  const [events, setEvents] = useState<MatchEvent[]>([]);
  
  // Event form state
  const [eventMinute, setEventMinute] = useState('');
  const [eventType, setEventType] = useState<'goal' | 'yellow_card' | 'red_card'>('goal');
  const [eventTeam, setEventTeam] = useState<'home' | 'opponent'>('home');
  const [eventPlayerId, setEventPlayerId] = useState(''); // Home player ID
  const [eventOpponentPlayer, setEventOpponentPlayer] = useState(''); // Opponent player name
  const [eventAssistantId, setEventAssistantId] = useState(''); // Home assistant ID
  const [eventOpponentAssistant, setEventOpponentAssistant] = useState(''); // Opponent assistant name

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<MatchEvent | null>(null);


  const selectedMatch = matches.find(m => m.id === selectedMatchId);
  const homeScore = useMemo(() => events.filter(e => e.type === 'goal' && e.team === 'home').length, [events]);
  const awayScore = useMemo(() => events.filter(e => e.type === 'goal' && e.team === 'opponent').length, [events]);

  useEffect(() => {
    if (matches.length > 0 && !selectedMatchId) {
        setSelectedMatchId(matches[0].id);
    } else if (matches.length === 0) {
        setSelectedMatchId(null);
    }
  }, [matches, selectedMatchId]);

  useEffect(() => {
    if (selectedMatch) {
      const initialStats = new Map<number, EditableMatchStats>();
      players.forEach(p => {
        const existingStat = selectedMatch.playerStats.find(s => s.playerId === p.id);
        if (selectedMatch.participatingPlayerIds.includes(p.id)) {
            initialStats.set(p.id, {
                dribbles: existingStat?.dribbles || 0,
                tackles: existingStat?.tackles || 0,
                isParticipant: true,
            });
        } else {
             initialStats.set(p.id, { dribbles: 0, tackles: 0, isParticipant: false });
        }
      });
      setMatchStats(initialStats);
      setEvents(selectedMatch.events || []);
    } else {
      setMatchStats(new Map());
      setEvents([]);
    }
  }, [selectedMatchId, players, matches]);

  const handleStatChange = (playerId: number, field: keyof EditableMatchStats, value: any) => {
    setMatchStats(prev => {
      const newStats = new Map(prev);
      // Ensure we have a valid stats object to update, providing a default if one doesn't exist.
      const playerStat = newStats.get(playerId) ?? { dribbles: 0, tackles: 0, isParticipant: false };
      // FIX: Replaced spread syntax with Object.assign to avoid a potential compiler issue with type inference.
      newStats.set(playerId, Object.assign({}, playerStat, { [field]: value }));
      return newStats;
    });
  };

  const handleAddEvent = (e: React.FormEvent) => {
      e.preventDefault();
      const playerName = eventTeam === 'home' ? players.find(p => p.id === parseInt(eventPlayerId))?.name : eventOpponentPlayer;
      const assistantName = eventTeam === 'home' ? players.find(p => p.id === parseInt(eventAssistantId))?.name : eventOpponentAssistant;

      if (!playerName || !eventMinute) {
          alert("Please fill in minute and player name.");
          return;
      }

      const newEvent: MatchEvent = {
          minute: parseInt(eventMinute),
          type: eventType,
          team: eventTeam,
          playerName,
          assistantName: eventType === 'goal' ? assistantName : undefined,
      };
      setEvents(prev => [...prev, newEvent].sort((a,b) => a.minute - b.minute));

      // Reset form
      setEventMinute('');
      setEventPlayerId('');
      setEventOpponentPlayer('');
      setEventAssistantId('');
      setEventOpponentAssistant('');
  };
  
  const openDeleteModal = (event: MatchEvent) => {
    setEventToDelete(event);
    setIsModalOpen(true);
  }
  
  const confirmDeleteEvent = () => {
    if (eventToDelete) {
        setEvents(prev => prev.filter(e => e !== eventToDelete));
    }
    setEventToDelete(null);
    setIsModalOpen(false);
  }

  const handleSave = () => {
    if (!selectedMatch) return;

    const newPlayerStats: PlayerMatchStats[] = [];
    
    matchStats.forEach((stats, playerId) => {
      if (stats.isParticipant) {
        const player = players.find(p => p.id === playerId);
        if (!player) return;

        const goals = events.filter(e => e.type === 'goal' && e.team === 'home' && e.playerName === player.name).length;
        const assists = events.filter(e => e.type === 'goal' && e.team === 'home' && e.assistantName === player.name).length;

        const aiPerformanceIndex =
          goals * AI_PERFORMANCE_WEIGHTS.goal +
          assists * AI_PERFORMANCE_WEIGHTS.assist +
          stats.dribbles * AI_PERFORMANCE_WEIGHTS.dribble +
          stats.tackles * AI_PERFORMANCE_WEIGHTS.tackle;
        
        newPlayerStats.push({
          playerId,
          goals,
          assists,
          dribbles: stats.dribbles,
          tackles: stats.tackles,
          aiPerformanceIndex: parseFloat(aiPerformanceIndex.toFixed(2)),
        });
      }
    });
    
    updateMatchData(selectedMatch.id, newPlayerStats, events);
    alert('Match data updated!');
  };

  if (matches.length === 0) {
      return (
          <div className="text-center p-8 bg-zinc-900 rounded-lg shadow-lg">
              <h3 className="text-2xl font-bold text-gray-400">No Matches Found</h3>
              <p className="text-gray-500 mt-2">Please create a match in the 'Match Setup' section first.</p>
          </div>
      );
  }

  return (
    <>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDeleteEvent}
        title="Delete Event"
        message="Are you sure you want to delete this match event?"
      />
      <div className="animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 text-emerald-400">Match Data Management</h2>
        <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Select Match</label>
                    <div className="flex items-center gap-4">
                        <select
                        value={selectedMatchId || ''}
                        onChange={e => setSelectedMatchId(Number(e.target.value))}
                        className="p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                        {matches.map(m => <option key={m.id} value={m.id}>vs {m.opponent} on {new Date(m.date).toLocaleDateString()}</option>)}
                        </select>
                    </div>
                </div>
                {selectedMatch && (
                    <div className="text-center">
                        <div className="flex items-center gap-4">
                            <img src={selectedMatch.homeLogoUrl} className="w-12 h-12" />
                            <p className="text-5xl font-bold"><span className="text-emerald-300">{homeScore}</span> - <span className="text-white">{awayScore}</span></p>
                            <img src={selectedMatch.opponentLogoUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${selectedMatch.opponent}`} className="w-12 h-12 rounded-full" />
                        </div>
                        <p className="text-sm text-gray-500 mt-1">Live Score</p>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Event Management */}
                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="text-xl font-bold mb-4 text-white">Live Match Events</h3>
                    <form onSubmit={handleAddEvent} className="space-y-3 p-3 bg-zinc-700/50 rounded-md mb-4">
                        <div className="grid grid-cols-2 gap-3">
                            <input type="number" placeholder="Min" value={eventMinute} onChange={e=>setEventMinute(e.target.value)} className="p-2 bg-zinc-700 rounded" required/>
                            <select value={eventType} onChange={e=>setEventType(e.target.value as any)} className="p-2 bg-zinc-700 rounded">
                                <option value="goal">Goal</option>
                                <option value="yellow_card">Yellow Card</option>
                                <option value="red_card">Red Card</option>
                            </select>
                        </div>
                         <select value={eventTeam} onChange={e=>setEventTeam(e.target.value as any)} className="w-full p-2 bg-zinc-700 rounded">
                            <option value="home">Home Team</option>
                            <option value="opponent">Opponent</option>
                        </select>
                        {eventTeam === 'home' ? (
                            <select value={eventPlayerId} onChange={e=>setEventPlayerId(e.target.value)} className="w-full p-2 bg-zinc-700 rounded" required>
                                <option value="">Select Player</option>
                                {players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        ) : (
                            <input type="text" placeholder="Opponent Player Name" value={eventOpponentPlayer} onChange={e=>setEventOpponentPlayer(e.target.value)} className="w-full p-2 bg-zinc-700 rounded" required/>
                        )}
                        {eventType === 'goal' && (
                            eventTeam === 'home' ? (
                                <select value={eventAssistantId} onChange={e=>setEventAssistantId(e.target.value)} className="w-full p-2 bg-zinc-700 rounded">
                                    <option value="">Select Assistant (Optional)</option>
                                    {players.filter(p => p.id !== parseInt(eventPlayerId)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            ) : (
                                <input type="text" placeholder="Opponent Assistant Name (Optional)" value={eventOpponentAssistant} onChange={e=>setEventOpponentAssistant(e.target.value)} className="w-full p-2 bg-zinc-700 rounded"/>
                            )
                        )}
                        <button type="submit" className="w-full flex items-center justify-center p-2 bg-emerald-600 rounded hover:bg-emerald-500 transition-colors font-semibold"><PlusCircle size={18} className="mr-2"/> Add Event</button>
                    </form>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                        {events.map((event, i) => (
                             <div key={i} className="flex items-center justify-between p-2 bg-zinc-700/50 rounded-md group">
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="font-bold w-6 text-right">{event.minute}'</span>
                                    {event.type === 'goal' && <Goal size={16} className="text-green-400"/>}
                                    {event.type === 'yellow_card' && <div className="w-3 h-4 bg-yellow-400 rounded-sm"></div>}
                                    {event.type === 'red_card' && <div className="w-3 h-4 bg-red-500 rounded-sm"></div>}
                                    <span className={event.team === 'home' ? 'text-white' : 'text-gray-400'}>{event.playerName}</span>
                                    {event.assistantName && <span className="text-xs text-gray-500">(A: {event.assistantName})</span>}
                                </div>
                                <button onClick={() => openDeleteModal(event)} className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Player Stats */}
                <div className="bg-zinc-800 p-4 rounded-lg">
                    <h3 className="text-xl font-bold mb-4 text-white">Player Participation & Stats</h3>
                    <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2">
                        <div className="grid grid-cols-7 gap-4 font-bold text-gray-400 sticky top-0 bg-zinc-800 py-2 z-10 text-sm">
                            <div className="col-span-2">Player</div>
                            <div className="text-center">Participant</div>
                            <div className="text-center">Goals</div>
                            <div className="text-center">Assists</div>
                            <div className="text-center">Dribbles</div>
                            <div className="text-center">Defense</div>
                        </div>
                        {players.map(player => {
                            const stats = matchStats.get(player.id) || { dribbles: 0, tackles: 0, isParticipant: false };
                            const goals = events.filter(e => e.type === 'goal' && e.team === 'home' && e.playerName === player.name).length;
                            const assists = events.filter(e => e.type === 'goal' && e.team === 'home' && e.assistantName === player.name).length;

                            return (
                            <div key={player.id} className="grid grid-cols-7 gap-4 items-center p-1 bg-zinc-700/50 rounded-md">
                                <div className="col-span-2 font-semibold flex items-center text-sm">
                                    <img src={player.photoUrl} alt={player.name} className="w-8 h-8 rounded-full mr-2 object-cover" />
                                    {player.name}
                                </div>
                                <div className="flex justify-center">
                                    <input type="checkbox" checked={stats.isParticipant} onChange={e => handleStatChange(player.id, 'isParticipant', e.target.checked)} className="w-5 h-5 bg-zinc-700 rounded border-zinc-600 focus:ring-emerald-500 text-emerald-500"/>
                                </div>
                                <div className="text-center font-bold text-white bg-zinc-900/50 p-1 rounded">{goals}</div>
                                <div className="text-center font-bold text-white bg-zinc-900/50 p-1 rounded">{assists}</div>
                                <input type="number" min="0" value={stats.dribbles} onChange={e => handleStatChange(player.id, 'dribbles', parseInt(e.target.value) || 0)} className="w-full p-1 bg-zinc-700 rounded text-center" disabled={!stats.isParticipant} />
                                <input type="number" min="0" value={stats.tackles} onChange={e => handleStatChange(player.id, 'tackles', parseInt(e.target.value) || 0)} className="w-full p-1 bg-zinc-700 rounded text-center" disabled={!stats.isParticipant} />
                            </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            
            <button onClick={handleSave} className="mt-6 w-full py-3 px-4 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors font-bold text-lg">
                Save Match Data
            </button>
        </div>
      </div>
    </>
  );
};

export default MatchDataManager;