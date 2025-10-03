import React, { useState, useRef } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { Trash2, UploadCloud } from 'lucide-react';
import ConfirmationModal from '../shared/ConfirmationModal';
import { fileToBase64 } from '../../utils';

const MatchSetupManager: React.FC = () => {
    const { matches, addMatch, deleteMatch } = useTeamData();
    const [opponent, setOpponent] = useState('');
    const [date, setDate] = useState('');
    const [homeLogoUrl, setHomeLogoUrl] = useState('https://api.iconify.design/ph:shield-check-fill.svg?color=%2310b981');
    const [opponentLogoUrl, setOpponentLogoUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [matchToDelete, setMatchToDelete] = useState<number | null>(null);
    const [isDraggingHome, setIsDraggingHome] = useState(false);
    const [isDraggingOpponent, setIsDraggingOpponent] = useState(false);
    const homeLogoFileInputRef = useRef<HTMLInputElement>(null);
    const opponentLogoFileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File, logoType: 'home' | 'opponent') => {
        if (file && file.type.startsWith('image/')) {
            try {
                const base64 = await fileToBase64(file);
                if (logoType === 'home') {
                    setHomeLogoUrl(base64);
                } else {
                    setOpponentLogoUrl(base64);
                }
            } catch (error) {
                console.error("Error converting file to Base64", error);
                alert("Failed to upload image. Please try again.");
            }
        } else {
            alert("Please upload a valid image file.");
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, logoType: 'home' | 'opponent') => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0], logoType);
        }
    };

    const handleDragEvents = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent, logoType: 'home' | 'opponent') => {
        handleDragEvents(e);
        logoType === 'home' ? setIsDraggingHome(false) : setIsDraggingOpponent(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0], logoType);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (opponent && date) {
            addMatch({ opponent, date, homeLogoUrl, opponentLogoUrl });
            setOpponent('');
            setDate('');
            setHomeLogoUrl('https://api.iconify.design/ph:shield-check-fill.svg?color=%2310b981');
            setOpponentLogoUrl('');
        }
    };

    const openDeleteModal = (matchId: number) => {
        setMatchToDelete(matchId);
        setIsModalOpen(true);
    }

    const confirmDelete = () => {
        if (matchToDelete !== null) {
            deleteMatch(matchToDelete);
            setMatchToDelete(null);
            setIsModalOpen(false);
        }
    }

    return (
        <>
            <ConfirmationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Match"
                message="Are you sure you want to delete this match? All associated stats will be lost."
            />
            <div className="animate-fade-in">
                <h2 className="text-3xl font-bold mb-6 text-emerald-400">Match Setup</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-zinc-900 p-8 rounded-lg shadow-lg">
                        <h3 className="text-xl font-bold mb-4 text-white">Create New Match</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                             <div>
                                <label htmlFor="opponent" className="block text-sm font-medium text-gray-400 mb-1">Opponent Name</label>
                                <input
                                    id="opponent"
                                    type="text"
                                    value={opponent}
                                    onChange={(e) => setOpponent(e.target.value)}
                                    placeholder="e.g. Rival Team FC"
                                    className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="date" className="block text-sm font-medium text-gray-400 mb-1">Match Date</label>
                                <input
                                    id="date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                                    required
                                />
                            </div>
                            <div onDrop={(e) => handleDrop(e, 'home')} onDragOver={handleDragEvents} onDragEnter={() => setIsDraggingHome(true)} onDragLeave={() => setIsDraggingHome(false)} className={`p-4 border-2 border-dashed rounded-lg transition-colors ${isDraggingHome ? 'border-emerald-500 bg-zinc-800' : 'border-zinc-700'}`}>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Home Team Logo</label>
                                <div className="flex items-center space-x-4">
                                    {homeLogoUrl ? <img src={homeLogoUrl} alt="Home Logo" className="w-16 h-16 rounded-full object-contain bg-zinc-700 p-1"/> : <div className="w-16 h-16 rounded-full bg-zinc-700 flex items-center justify-center"><UploadCloud className="w-8 h-8 text-zinc-500"/></div>}
                                    <div className="flex-1 space-y-2">
                                        <input type="text" value={homeLogoUrl} onChange={(e) => setHomeLogoUrl(e.target.value)} placeholder="Paste Image URL" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600" />
                                        <p className="text-center text-xs text-gray-500">OR</p>
                                        <button type="button" onClick={() => homeLogoFileInputRef.current?.click()} className="w-full p-2 bg-zinc-600 text-white rounded-md hover:bg-zinc-500 transition-colors">
                                            Upload from Device
                                        </button>
                                        <input type="file" ref={homeLogoFileInputRef} onChange={(e) => handleFileChange(e, 'home')} accept="image/*" className="hidden" />
                                    </div>
                                </div>
                            </div>
                            <div onDrop={(e) => handleDrop(e, 'opponent')} onDragOver={handleDragEvents} onDragEnter={() => setIsDraggingOpponent(true)} onDragLeave={() => setIsDraggingOpponent(false)} className={`p-4 border-2 border-dashed rounded-lg transition-colors ${isDraggingOpponent ? 'border-emerald-500 bg-zinc-800' : 'border-zinc-700'}`}>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Opponent Logo</label>
                                <div className="flex items-center space-x-4">
                                    {opponentLogoUrl ? <img src={opponentLogoUrl} alt="Opponent Logo" className="w-16 h-16 rounded-full object-contain bg-zinc-700 p-1"/> : <div className="w-16 h-16 rounded-full bg-zinc-700 flex items-center justify-center"><UploadCloud className="w-8 h-8 text-zinc-500"/></div>}
                                    <div className="flex-1 space-y-2">
                                        <input type="text" value={opponentLogoUrl} onChange={(e) => setOpponentLogoUrl(e.target.value)} placeholder="Paste Image URL or leave blank" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600" />
                                        <p className="text-center text-xs text-gray-500">OR</p>
                                        <button type="button" onClick={() => opponentLogoFileInputRef.current?.click()} className="w-full p-2 bg-zinc-600 text-white rounded-md hover:bg-zinc-500 transition-colors">
                                            Upload from Device
                                        </button>
                                        <input type="file" ref={opponentLogoFileInputRef} onChange={(e) => handleFileChange(e, 'opponent')} accept="image/*" className="hidden" />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 px-4 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors font-bold text-lg !mt-6"
                            >
                                Create Match
                            </button>
                        </form>
                    </div>
                    <div className="bg-zinc-900 p-6 rounded-lg shadow-lg max-h-[600px] overflow-y-auto">
                        <h3 className="text-xl font-bold mb-4 text-white">Existing Matches</h3>
                        <ul className="space-y-3">
                            {matches.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(match => (
                                <li key={match.id} className="flex items-center justify-between p-3 bg-zinc-800 rounded-md group">
                                    <div className="flex items-center gap-3">
                                        <img src={match.homeLogoUrl || 'https://api.iconify.design/ph:shield-check-fill.svg?color=%2310b981'} alt="Home" className="w-8 h-8 rounded-full object-contain"/>
                                        <img src={match.opponentLogoUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${match.opponent}`} alt={match.opponent} className="w-8 h-8 rounded-full object-contain"/>
                                        <div>
                                            <p className="font-semibold">vs {match.opponent}</p>
                                            <p className="text-xs text-gray-400">{new Date(match.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => openDeleteModal(match.id)} className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 size={18} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MatchSetupManager;
