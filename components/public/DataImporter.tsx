import React, { useState, useCallback } from 'react';
import { UploadCloud, XCircle, UserCog } from 'lucide-react';
import { TeamDataBundle } from '../../types';

interface DataImporterProps {
    onDataLoaded: (data: TeamDataBundle) => void;
    onEnterAdminView: () => void;
}

const DataImporter: React.FC<DataImporterProps> = ({ onDataLoaded, onEnterAdminView }) => {
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFile = (file: File) => {
        if (file && file.type === 'application/json') {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const json = JSON.parse(e.target?.result as string);
                    if (json.players && json.matches && json.news && Array.isArray(json.gallery)) {
                        onDataLoaded(json);
                        setError(null);
                    } else {
                        setError('Invalid JSON structure. Missing players, matches, news, or gallery keys.');
                    }
                } catch (err) {
                    setError('Failed to parse JSON file. Please ensure it is valid.');
                }
            };
            reader.readAsText(file);
        } else {
            setError('Please upload a valid .json file.');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };
    
    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [onDataLoaded]);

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
        <div className="flex items-center justify-center min-h-screen bg-zinc-900 text-gray-200">
            <div className="relative text-center p-10 bg-zinc-800 rounded-xl shadow-2xl max-w-lg w-full m-4">
                <h1 className="text-4xl font-bold text-emerald-400 mb-2">F.C. Águia Dourada</h1>
                <p className="text-gray-400 mb-8">To view team stats and news, please import the `team-data.json` file.</p>

                <div 
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    className={`relative border-2 border-dashed rounded-lg p-12 transition-colors duration-300 ${isDragging ? 'border-emerald-500 bg-zinc-700/50' : 'border-zinc-600'}`}
                >
                    <input
                        type="file"
                        id="file-upload"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleFileChange}
                        accept=".json"
                    />
                    <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
                        <UploadCloud className="w-16 h-16 text-zinc-500 mb-4" />
                        <span className="font-semibold text-emerald-400">Click to upload</span>
                        <span className="text-gray-400 mt-1">or drag and drop</span>
                        <span className="text-xs text-zinc-500 mt-2">JSON file only</span>
                    </label>
                </div>
                
                {error && (
                    <div className="mt-6 flex items-center justify-center bg-red-500/10 text-red-400 p-3 rounded-lg border border-red-500/30">
                        <XCircle className="w-5 h-5 mr-2" />
                        <span>{error}</span>
                    </div>
                )}
                
                <button
                    onClick={onEnterAdminView}
                    className="absolute bottom-4 right-4 text-zinc-500 hover:text-emerald-400 transition-colors duration-200"
                    aria-label="Enter Admin Panel"
                    title="Enter Admin Panel"
                >
                    <UserCog className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};

export default DataImporter;