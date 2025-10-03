import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTeamData } from '../../context/TeamDataContext';

const Header: React.FC = () => {
  const { teamName } = useTeamData();
  
  const nameParts = teamName.split(' ');
  const primaryName = nameParts.slice(0, 2).join(' ');
  const secondaryName = nameParts.slice(2).join(' ');

  return (
    <header className="bg-zinc-900/80 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-10 h-10 text-emerald-400" />
          <h1 className="text-3xl font-bold tracking-wider text-white">
            <span className="text-emerald-400">{primaryName}</span> {secondaryName}
          </h1>
        </div>
        <p className="hidden md:block text-sm text-gray-400">Your Club's Digital Home</p>
      </div>
    </header>
  );
};

export default Header;