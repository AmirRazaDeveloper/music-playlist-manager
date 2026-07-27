import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="bg-spotify-card/40 border border-spotify-border/40 rounded-xl p-4 animate-pulse space-y-3">
      <div className="w-full aspect-square bg-spotify-border/40 rounded-lg"></div>
      <div className="h-4 bg-spotify-border/40 rounded w-3/4"></div>
      <div className="h-3 bg-spotify-border/30 rounded w-1/2"></div>
    </div>
  );
};

export const SongRowSkeleton = () => {
  return (
    <div className="flex items-center gap-4 px-4 py-3 rounded-lg animate-pulse bg-spotify-card/20">
      <div className="w-8 h-8 bg-spotify-border/40 rounded"></div>
      <div className="w-10 h-10 bg-spotify-border/40 rounded-md"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-spotify-border/40 rounded w-1/3"></div>
        <div className="h-3 bg-spotify-border/30 rounded w-1/4"></div>
      </div>
      <div className="w-16 h-3 bg-spotify-border/30 rounded"></div>
    </div>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div className="bg-spotify-card/40 border border-spotify-border/40 rounded-2xl p-6 animate-pulse space-y-2">
      <div className="h-3 bg-spotify-border/30 rounded w-1/3"></div>
      <div className="h-8 bg-spotify-border/50 rounded w-1/2"></div>
    </div>
  );
};
