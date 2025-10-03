
import React, { useState } from 'react';
import { Users, FilePlus, BarChart, CalendarPlus, ImagePlus, Database, ClipboardList } from 'lucide-react';
import PlayerManager from './admin/PlayerManager';
import NewsPublisher from './admin/NewsPublisher';
import MatchDataManager from './admin/MatchDataManager';
import MatchSetupManager from './admin/MatchSetupManager';
import GalleryManager from './admin/GalleryManager';
import DataAdminManager from './admin/DataAdminManager';
import StatsManager from './admin/StatsManager';

type AdminSection = 'players' | 'news' | 'matches' | 'matchSetup' | 'gallery' | 'dataIO' | 'stats';

const AdminPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AdminSection>('matches');

  const renderSection = () => {
    switch (activeSection) {
      case 'players':
        return <PlayerManager />;
      case 'news':
        return <NewsPublisher />;
      case 'matches':
        return <MatchDataManager />;
      case 'matchSetup':
        return <MatchSetupManager />;
      case 'gallery':
        return <GalleryManager />;
      case 'dataIO':
        return <DataAdminManager />;
      case 'stats':
        return <StatsManager />;
      default:
        return null;
    }
  };

  const navItems = [
    { id: 'matches', label: 'Match Data', icon: BarChart },
    { id: 'matchSetup', label: 'Match Setup', icon: CalendarPlus },
    { id: 'stats', label: 'Statistics', icon: ClipboardList },
    { id: 'players', label: 'Player Management', icon: Users },
    { id: 'news', label: 'Publish News', icon: FilePlus },
    { id: 'gallery', label: 'Gallery Management', icon: ImagePlus },
    { id: 'dataIO', label: 'Data I/O', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-zinc-800 text-gray-200 flex">
      <aside className="w-64 bg-zinc-900 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          <h1 className="text-2xl font-bold text-emerald-400 mb-8">Admin Panel</h1>
          <nav className="space-y-3">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id as AdminSection)}
                className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-200 ease-in-out text-lg font-medium ${
                  activeSection === item.id
                    ? 'bg-emerald-500 text-white shadow-lg'
                    : 'text-gray-400 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                <item.icon className="w-6 h-6 mr-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="text-center text-xs text-gray-500">
          <p>Press F4 + F2 to exit Admin Mode.</p>
        </div>
      </aside>
      <main className="flex-grow p-8 overflow-y-auto">
        {renderSection()}
      </main>
    </div>
  );
};

export default AdminPage;
