import React, { useState } from 'react';
import { BarChart, Users, FileText, Calendar, Camera } from 'lucide-react';
import Header from './shared/Header';
import Footer from './shared/Footer';
import NewsFeed from './public/NewsFeed';
import RosterList from './public/RosterList';
import MatchSchedule from './public/MatchSchedule';
import StatsDashboard from './public/StatsDashboard';
import DataImporter from './public/DataImporter';
import { PublicDataContext, usePublicData } from '../context/PublicDataContext';
import { TeamDataBundle } from '../types';

type Section = 'news' | 'roster' | 'matches' | 'stats' | 'gallery';

interface PublicPageProps {
  onEnterAdminView: () => void;
}

const PublicPage: React.FC<PublicPageProps> = ({ onEnterAdminView }) => {
  const [activeSection, setActiveSection] = useState<Section>('news');
  const [teamData, setTeamData] = useState<TeamDataBundle | null>(null);

  const handleDataLoaded = (data: TeamDataBundle) => {
    setTeamData(data);
  };
  
  if (!teamData) {
      return <DataImporter onDataLoaded={handleDataLoaded} onEnterAdminView={onEnterAdminView} />;
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'news':
        return <NewsFeed />;
      case 'roster':
        return <RosterList />;
      case 'matches':
        return <MatchSchedule />;
      case 'stats':
        return <StatsDashboard />;
      case 'gallery':
        return <MediaGallery />;
      default:
        return <NewsFeed />;
    }
  };

  const navItems = [
    { id: 'news', label: 'News', icon: FileText },
    { id: 'roster', label: 'Roster', icon: Users },
    { id: 'matches', label: 'Matches', icon: Calendar },
    { id: 'stats', label: 'Stats', icon: BarChart },
    { id: 'gallery', label: 'Gallery', icon: Camera },
  ];

  return (
    <PublicDataContext.Provider value={teamData}>
      <div className="min-h-screen bg-zinc-900 text-gray-100 flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-3 xl:col-span-2">
              <div className="sticky top-24 bg-zinc-800 rounded-lg p-4 shadow-lg">
                <h2 className="text-xl font-bold mb-4 text-emerald-400">Navigation</h2>
                <nav className="space-y-2">
                  {navItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id as Section)}
                      className={`w-full flex items-center px-4 py-2 text-left rounded-md transition-all duration-200 ease-in-out font-semibold ${
                        activeSection === item.id
                          ? 'bg-zinc-700 text-emerald-400 border-l-4 border-emerald-400'
                          : 'text-gray-300 hover:bg-zinc-700 hover:text-white'
                      }`}
                    >
                      <item.icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </button>
                  ))}
                </nav>
              </div>
            </aside>
            <div className="lg:col-span-9 xl:col-span-10">
              {renderSection()}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </PublicDataContext.Provider>
  );
};

const MediaGallery: React.FC = () => {
    const { gallery } = usePublicData();
    return (
        <div className="bg-zinc-800 p-6 rounded-lg shadow-xl animate-fade-in">
            <h2 className="text-3xl font-bold mb-6 text-emerald-400 border-b-2 border-emerald-500 pb-2">Media Gallery</h2>
            {gallery.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {gallery.map((imageUrl, i) => (
                        <div key={imageUrl} className="overflow-hidden rounded-lg shadow-lg group transform hover:scale-105 transition-transform duration-300 aspect-square">
                            <img src={imageUrl} alt={`Gallery image ${i + 1}`} className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <Camera className="w-16 h-16 mx-auto mb-4" />
                    <h3 className="text-xl">The gallery is currently empty.</h3>
                    <p>Check back later for new photos!</p>
                </div>
            )}
        </div>
    );
}


export default PublicPage;