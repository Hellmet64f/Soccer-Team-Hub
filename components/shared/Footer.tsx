
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-zinc-900 border-t border-zinc-800 mt-12">
      <div className="container mx-auto px-4 py-6 text-center text-gray-400">
        <p>&copy; {new Date().getFullYear()} F.C. Águia Dourada. All Rights Reserved.</p>
        <p className="text-xs mt-2">A cutting-edge platform for the modern fan.</p>
      </div>
    </footer>
  );
};

export default Footer;