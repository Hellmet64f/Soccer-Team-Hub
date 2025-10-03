import React, { useState, useCallback, useEffect } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { TeamDataBundle } from '../../types';
import { UploadCloud, CheckCircle, XCircle, Save } from 'lucide-react';
import DownloadButton from '../public/DownloadButton';

const DataAdminManager: React.FC = () => {
    const { loadTeamData, teamName, updateTeamName } = useTeamData();
    const [editableTeamName, setEditableTeamName] = useState(teamName);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        setEditableTeamName(teamName);
    }, [teamName]);

    const handleNameSave = () => {
        updateTeamName(editableTeamName);
        alert("Team name updated!");
    };
    
    const handleFile = (file: File) => {
        if (file && file.type === 'application/json') {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const json = JSON.parse(e.target?.result as string) as TeamDataBundle;
                    if (json.teamName && json.players && json.matches && json.news && Array.isArray(json.gallery)) {
                        loadTeamData(json);
                        setError(null);
                        setSuccess('Data loaded successfully! All sections are now populated.');
                    } else {
                        setSuccess(null);
                        setError('Invalid JSON structure. Make sure the file includes teamName, players, matches, news, and gallery keys.');
                    }
                } catch (err) {
                    setSuccess(null);
                    setError('Failed to parse JSON file. Please ensure it is valid.');
                }
            };
            reader.readAsText(file);
        } else {
            setSuccess(null);
            setError('Please upload a valid .json file.');
        }
    };
    
    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [loadTeamData]);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);
    
    const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold mb-6 text-emerald-400">Data & Settings</h2>
            
            <div className="bg-zinc-900 p-6 rounded-lg shadow-lg mb-8">
                <h3 className="text-xl font-semibold mb-4">Team Settings</h3>
                <div className="flex items-end gap-4">
                    <div className="flex-grow">
                        <label htmlFor="teamName" className="block text-sm font-medium text-gray-400 mb-1">Team Name</label>
                        <input
                            id="teamName"
                            type="text"
                            value={editableTeamName}
                            onChange={(e) => setEditableTeamName(e.target.value)}
                            className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                        />
                    </div>
                    <button 
                        onClick={handleNameSave}
                        className="px-4 py-3 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors font-semibold flex items-center gap-2"
                    >
                        <Save size={18} /> Save
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold mb-4">Load Data From File</h3>
                    <p className="text-gray-400 mb-4 text-sm">Load a previously saved `team-data.json` file to restore your admin panel state.</p>
                    <div 
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-colors duration-300 ${isDragging ? 'border-emerald-500 bg-zinc-700/50' : 'border-zinc-700'}`}
                    >
                        <input
                            type="file"
                            id="admin-file-upload"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                            accept=".json"
                        />
                        <label htmlFor="admin-file-upload" className="flex flex-col items-center cursor-pointer">
                            <UploadCloud className="w-12 h-12 text-zinc-500 mb-3" />
                            <span className="font-semibold text-emerald-400">Click to upload</span>
                            <span className="text-gray-400 mt-1 text-sm">or drag and drop</span>
                        </label>
                    </div>
                    {error && (
                        <div className="mt-4 flex items-center bg-red-500/10 text-red-400 p-3 rounded-lg border border-red-500/30">
                            <XCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    {success && (
                        <div className="mt-4 flex items-center bg-emerald-500/10 text-emerald-300 p-3 rounded-lg border border-emerald-500/30">
                            <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                            <span>{success}</span>
                        </div>
                    )}
                </div>
                
                <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold mb-4">Save Current Data</h3>
                    <p className="text-gray-400 mb-4 text-sm">Download all current team data into a single `team-data.json` file. Keep this file safe to load your progress later.</p>
                    <DownloadButton />
                </div>
            </div>
        </div>
    );
};

export default DataAdminManager;