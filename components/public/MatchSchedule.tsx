
import React, { useState } from 'react';
import { usePublicData } from '../../context/PublicDataContext';
import { Match, MatchEvent } from '../../types';
import { Goal, User, Clock } from 'lucide-react';

const MatchSchedule: React.FC = () => {
  const { matches } = usePublicData();

  return (
    <div className="bg-zinc-800 p-6 rounded-lg shadow-xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 text-emerald-400 border-b-2 border-emerald-500 pb-2">Matches & Results</h2>
      <div className="space-y-6">
        {matches.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(match => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </div>
  );
};

const MatchCard: React.FC<{ match: Match }> = ({ match }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const defaultHomeLogo = "https://api.iconify.design/ph:shield-check-fill.svg?color=%2310b981";
    const defaultOpponentLogo = `https://api.dicebear.com/8.x/initials/svg?seed=${match.opponent}`;

    return (
        <div className="bg-zinc-700/50 rounded-lg shadow-md overflow-hidden transition-all duration-300">
            <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-zinc-700" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex items-center space-x-4">
                    <img src={match.homeLogoUrl || defaultHomeLogo} className="w-10 h-10 rounded-full object-contain bg-zinc-800 p-1" alt="Home Team Logo" />
                    <div>
                        <p className="text-lg font-semibold">Our Team</p>
                        <p className="text-xs text-gray-400">{new Date(match.date).toLocaleDateString()}</p>
                    </div>
                </div>
                <div className="text-center">
                    <p className="text-3xl font-bold">
                        <span className="text-emerald-300">{match.homeScore}</span> - <span className="text-white">{match.awayScore}</span>
                    </p>
                    <p className="text-xs text-gray-500">Final Score</p>
                </div>
                <div className="flex items-center space-x-4 text-right">
                    <div>
                        <p className="text-lg font-semibold">{match.opponent}</p>
                        <p className="text-xs text-gray-400">Opponent</p>
                    </div>
                    <img src={match.opponentLogoUrl || defaultOpponentLogo} className="w-10 h-10 rounded-full object-contain bg-zinc-800 p-1" alt={match.opponent} />
                </div>
            </div>
            {isExpanded && (
                <div className="bg-zinc-800 p-4 border-t border-zinc-600 animate-fade-in">
                    <h4 className="text-lg font-semibold mb-2 text-emerald-400">Match Timeline</h4>
                    {match.events.length > 0 ? (
                        <ul className="space-y-2">
                            {match.events.sort((a,b) => a.minute - b.minute).map((event, index) => (
                                <li key={index} className="flex items-center text-sm">
                                    <Clock className="w-4 h-4 mr-2 text-gray-500"/>
                                    <span className="font-bold w-8 text-right mr-2">{event.minute}'</span>
                                    {event.type === 'goal' && <Goal className="w-4 h-4 mr-2 text-green-400"/>}
                                    {event.type === 'yellow_card' && <div title="Yellow Card" className="w-3 h-4 mr-2 bg-yellow-400 rounded-sm"></div>}
                                    {event.type === 'red_card' && <div title="Red Card" className="w-3 h-4 mr-2 bg-red-500 rounded-sm"></div>}
                                    <span className={`mr-1 ${event.team === 'home' ? 'text-white' : 'text-gray-400'}`}>{event.playerName}</span>
                                    {event.team === 'opponent' && <span className="text-xs text-gray-500 mr-1">(Opp.)</span>}
                                    {event.assistantName && event.type === 'goal' && <><User className="w-4 h-4 ml-2 mr-2 text-blue-400"/><span className="text-gray-400">(Assist: {event.assistantName})</span></>}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">No events recorded for this match.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MatchSchedule;