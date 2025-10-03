
import React from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { Download } from 'lucide-react';

const DownloadButton: React.FC = () => {
    const { getTeamDataAsJson } = useTeamData();

    const handleDownload = () => {
        const jsonString = getTeamDataAsJson();
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'team-data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <button
            onClick={handleDownload}
            className="w-full flex items-center justify-center px-4 py-2 text-left rounded-md transition-all duration-200 ease-in-out font-semibold bg-emerald-600 text-white hover:bg-emerald-500 shadow-md"
        >
            <Download className="w-5 h-5 mr-3" />
            Download Data
        </button>
    );
};

export default DownloadButton;