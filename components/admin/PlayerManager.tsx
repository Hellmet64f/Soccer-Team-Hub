
import React, { useState, useEffect, useRef } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { Player } from '../../types';
import { Trash2, UploadCloud } from 'lucide-react';
import ConfirmationModal from '../shared/ConfirmationModal';
import { fileToBase64 } from '../../utils';

const PlayerManager: React.FC = () => {
  const { players, addPlayer, updatePlayer, deletePlayer } = useTeamData();
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playerToDelete, setPlayerToDelete] = useState<number | null>(null);

  const handleSelectPlayer = (player: Player) => {
    setSelectedPlayer(player);
  };
  
  const openDeleteModal = (e: React.MouseEvent, playerId: number) => {
      e.stopPropagation();
      setPlayerToDelete(playerId);
      setIsModalOpen(true);
  }

  const confirmDelete = () => {
      if (playerToDelete !== null) {
          deletePlayer(playerToDelete);
          if (selectedPlayer?.id === playerToDelete) {
            setSelectedPlayer(null);
          }
          setPlayerToDelete(null);
          setIsModalOpen(false);
      }
  }

  const handleClear = () => {
      setSelectedPlayer(null);
  }

  return (
    <>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Player"
        message="Are you sure you want to delete this player? This action cannot be undone."
      />
      <div className="animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 text-emerald-400">Player Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4">{selectedPlayer ? 'Edit Player' : 'Add New Player'}</h3>
            <PlayerForm 
              player={selectedPlayer} 
              onAdd={addPlayer} 
              onUpdate={updatePlayer}
              onClear={handleClear}
              />
          </div>
          <div className="bg-zinc-900 p-6 rounded-lg shadow-lg max-h-[600px] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-4">Current Roster</h3>
            <ul className="space-y-2">
              {players.map(p => (
                <li key={p.id} onClick={() => handleSelectPlayer(p)} className="flex items-center justify-between p-3 bg-zinc-800 rounded-md cursor-pointer hover:bg-emerald-500/20 group">
                  <div className="flex items-center">
                      <img src={p.photoUrl} alt={p.name} className="w-10 h-10 rounded-full mr-4 object-cover" />
                      <span>{p.name}</span>
                  </div>
                  <div className="flex items-center">
                      <span className="text-sm text-gray-400 mr-4">{p.position}</span>
                      <button onClick={(e) => openDeleteModal(e, p.id)} className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 size={18} />
                      </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};


interface PlayerFormProps {
    player: Player | null;
    onAdd: (player: Omit<Player, 'id'>) => void;
    onUpdate: (player: Player) => void;
    onClear: () => void;
}

const PlayerForm: React.FC<PlayerFormProps> = ({ player, onAdd, onUpdate, onClear }) => {
    const [formData, setFormData] = useState({ name: '', position: '', photoUrl: '', bio: '', status: 'active' as Player['status']});
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if(player) {
            setFormData(player);
        } else {
            setFormData({ name: '', position: '', photoUrl: '', bio: '', status: 'active' });
        }
    }, [player]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }
    
    const handleFile = async (file: File) => {
        if (file && file.type.startsWith('image/')) {
            try {
                const base64 = await fileToBase64(file);
                setFormData(prev => ({ ...prev, photoUrl: base64 }));
            } catch (error) {
                console.error("Error converting file to Base64", error);
                alert("Failed to upload image. Please try again.");
            }
        } else {
            alert("Please upload a valid image file.");
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleDragEvents = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragEnter = (e: React.DragEvent) => {
        handleDragEvents(e);
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        handleDragEvents(e);
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        handleDragEvents(e);
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.photoUrl) {
            alert("Please provide a photo URL or upload an image.");
            return;
        }
        if (player) {
            onUpdate({ ...player, ...formData });
        } else {
            onAdd(formData);
        }
        onClear();
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Name" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
            <input type="text" name="position" value={formData.position} onChange={handleChange} placeholder="Position" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
            
            <div
                onDrop={handleDrop}
                onDragOver={handleDragEvents}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                className={`p-4 border-2 border-dashed rounded-lg transition-colors duration-300 ${isDragging ? 'border-emerald-500 bg-zinc-800' : 'border-zinc-700'}`}
            >
                <div className="flex items-center space-x-4">
                    {formData.photoUrl ? 
                        <img src={formData.photoUrl} alt="Player" className="w-20 h-20 rounded-full object-cover bg-zinc-700"/> :
                        <div className="w-20 h-20 rounded-full bg-zinc-700 flex items-center justify-center">
                            <UploadCloud className="w-8 h-8 text-zinc-500" />
                        </div>
                    }
                    <div className="flex-1 space-y-2">
                        <label htmlFor="photoUrl" className="text-sm font-medium text-gray-400">Player Photo</label>
                        <input id="photoUrl" type="text" name="photoUrl" value={formData.photoUrl} onChange={handleChange} placeholder="Paste Image URL" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                        <p className="text-center text-xs text-gray-500">OR DRAG & DROP / CLICK TO UPLOAD</p>
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full p-2 bg-zinc-600 text-white rounded-md hover:bg-zinc-500 transition-colors">
                            Upload from Device
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    </div>
                </div>
            </div>

            <textarea name="bio" value={formData.bio} onChange={handleChange} placeholder="Biography" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-24" required />
            <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="active">Active</option>
                <option value="injured">Injured</option>
                <option value="loaned">Loaned</option>
            </select>
            <div className="flex space-x-2">
                <button type="submit" className="flex-1 py-2 px-4 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors">{player ? 'Update Player' : 'Add Player'}</button>
                {player && <button type="button" onClick={onClear} className="py-2 px-4 bg-gray-600 rounded-md hover:bg-gray-500 transition-colors">Clear</button>}
            </div>
        </form>
    )
}

export default PlayerManager;
