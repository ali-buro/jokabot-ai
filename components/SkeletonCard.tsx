import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-xl mb-8 animate-pulse">
      <div className="p-4 flex items-center justify-between border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-700"></div>
          <div className="h-3 w-24 bg-slate-700 rounded"></div>
        </div>
      </div>
      <div className="p-6">
        <div className="h-4 bg-slate-700 rounded w-3/4 mb-3"></div>
        <div className="h-4 bg-slate-700 rounded w-1/2 mb-6"></div>
        <div className="h-6 bg-slate-700 rounded w-2/3 mb-6"></div>
        <div className="w-full aspect-video rounded-xl bg-slate-700/50"></div>
      </div>
    </div>
  );
};