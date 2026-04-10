import React, { useState } from 'react';
import { useEpics } from '../hooks/useEpics';
import { EpicDetails } from './EpicDetails';

export const EpicList: React.FC<{ workspaceSlug: string; projectId: string }> = ({ workspaceSlug, projectId }) => {
  const { epics, isLoading, error } = useEpics(workspaceSlug, projectId);
  const [selectedEpicId, setSelectedEpicId] = useState<string | null>(null);

  if (isLoading) return <div className="text-center py-10 text-tertiary">Loading epics...</div>;
  if (error) return <div className="p-4 bg-danger-subtle text-danger-primary rounded-lg">Failed to load epics: {error.message}</div>;
  if (!epics || epics.length === 0) return (
    <div className="flex flex-col items-center justify-center py-16 bg-surface-1 rounded-xl border border-subtle border-dashed">
      <div className="text-4xl mb-4 opacity-50">📋</div>
      <p className="text-secondary font-medium">No epics found for this project.</p>
      <p className="text-tertiary text-sm mt-1">Create an epic from the button above to get started.</p>
    </div>
  );

  const selectedEpic = epics.find(e => String(e.id) === String(selectedEpicId));

  if (selectedEpicId && selectedEpic) {
    return (
      <EpicDetails 
        workspaceSlug={workspaceSlug} 
        projectId={projectId} 
        epic={selectedEpic} 
        onBack={() => setSelectedEpicId(null)} 
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {epics.map((epic) => (
        <div 
          key={epic.id} 
          onClick={() => setSelectedEpicId(String(epic.id))}
          className="group cursor-pointer bg-layer-1 p-6 rounded-xl border border-subtle shadow-sm hover:shadow-md transition-all hover:border-accent-primary/20"
        >
          <div className="flex justify-between items-start">
            <div className="max-w-2xl">
              <h3 className="text-xl font-bold text-primary group-hover:text-accent-primary transition-colors tracking-tight">{epic.title}</h3>
              <p className="text-secondary mt-2 line-clamp-2 leading-relaxed">
                {epic.description || "No description provided."}
              </p>
              
              <div className="mt-6 flex items-center space-x-6 text-sm text-tertiary">
                <span className="flex items-center">
                  <span className={`w-2 h-2 rounded-full mr-2 ${epic.status === 'done' ? 'bg-success-primary' : epic.status === 'in_progress' ? 'bg-accent-primary' : 'bg-neutral-400'}`} />
                  <span className="capitalize">{epic.status?.replace('_', ' ') || 'Todo'}</span>
                </span>
                
                <span className="flex items-center bg-accent-subtle text-accent-primary px-3 py-1 rounded-full font-medium">
                  {epic.issues_count || 0} {(epic.issues_count === 1) ? 'task' : 'tasks'}
                </span>
              </div>
            </div>
            
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="text-accent-primary bg-accent-subtle hover:bg-accent-primary hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                View Details
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
