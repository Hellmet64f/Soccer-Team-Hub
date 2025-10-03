import React, { createContext, useContext } from 'react';
import { TeamDataBundle } from '../types';

export const PublicDataContext = createContext<TeamDataBundle | undefined>(undefined);

export const usePublicData = () => {
  const context = useContext(PublicDataContext);
  if (context === undefined) {
    throw new Error('usePublicData must be used within a PublicDataProvider');
  }
  return context;
};