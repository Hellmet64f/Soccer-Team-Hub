import React from 'react';
import { usePublicData } from '../../context/PublicDataContext';
import { NewsArticle } from '../../types';
import { ImageOff } from 'lucide-react';

const NewsFeed: React.FC = () => {
  const { news } = usePublicData();

  return (
    <div className="bg-zinc-800 p-6 rounded-lg shadow-xl animate-fade-in">
      <h2 className="text-3xl font-bold mb-6 text-emerald-400 border-b-2 border-emerald-500 pb-2">Latest News</h2>
      <div className="space-y-8">
        {news.map((article) => (
          <NewsArticleItem key={article.id} article={article} />
        ))}
      </div>
    </div>
  );
};

const NewsArticleItem: React.FC<{ article: NewsArticle }> = ({ article }) => {
    const timeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " minutes ago";
        return Math.floor(seconds) + " seconds ago";
    }

    return (
        <article className="bg-zinc-700/50 rounded-lg shadow-md hover:bg-zinc-700 transition-colors duration-300 overflow-hidden">
            {article.imageUrl ? (
                <img src={article.imageUrl} alt={article.title} className="w-full h-56 object-cover" />
            ) : (
                <div className="w-full h-56 bg-zinc-800 flex items-center justify-center">
                    <ImageOff className="w-16 h-16 text-zinc-600" />
                </div>
            )}
            <div className="p-5">
              <h3 className="text-2xl font-bold text-emerald-300 mb-2">{article.title}</h3>
              <p className="text-gray-400 text-xs mb-3">{timeAgo(article.timestamp)}</p>
              <p className="text-gray-300 text-justify whitespace-pre-wrap">{article.content}</p>
            </div>
        </article>
    );
};

export default NewsFeed;