import React, { useState } from 'react';
import { useEpicIssues } from '../hooks/useEpicIssues';
import epicService, { Epic } from '../services/epic.service';

interface EpicDetailsProps {
  workspaceSlug: string;
  projectId: string;
  epic: Epic;
  onBack: () => void;
}

type Mode = 'view' | 'create-task' | 'add-existing';

export const EpicDetails: React.FC<EpicDetailsProps> = ({ workspaceSlug, projectId, epic, onBack }) => {
  const { epicIssues, isLoading, error, mutate } = useEpicIssues(workspaceSlug, projectId, epic.id);

  const [mode, setMode] = useState<Mode>('view');
  const [taskName, setTaskName] = useState('');
  const [existingIssueId, setExistingIssueId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const resetForm = () => {
    setMode('view');
    setTaskName('');
    setExistingIssueId('');
    setSubmitError('');
    setIsSubmitting(false);
  };

  const handleCreateTask = async () => {
    if (!taskName.trim()) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await epicService.createTaskInEpic(workspaceSlug, projectId, epic.id, taskName.trim());
      mutate();
      resetForm();
    } catch (err: any) {
      setSubmitError(err?.message || err?.detail || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExisting = async () => {
    if (!existingIssueId.trim()) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await epicService.addIssueToEpic(workspaceSlug, projectId, epic.id, existingIssueId.trim());
      mutate();
      resetForm();
    } catch (err: any) {
      setSubmitError(err?.message || err?.detail || 'Failed to link task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusColor =
    epic.status === 'done'
      ? 'bg-success-primary'
      : epic.status === 'in_progress'
      ? 'bg-amber-500'
      : 'bg-slate-400';

  return (
    <div className="bg-layer-1 rounded-2xl border border-subtle shadow-sm overflow-hidden">
      {/* ── Header ── */}
      <div className="px-7 py-6 bg-surface-1 border-b border-subtle">
        <button
          onClick={onBack}
          className="flex items-center text-sm text-tertiary opacity-50 hover:text-accent-primary mb-4 transition-colors"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Epics
        </button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-primary leading-tight">{epic.title}</h2>
            {epic.description && (
              <p className="text-tertiary mt-1 text-sm leading-relaxed">{epic.description}</p>
            )}
          </div>
          <span className="mt-1 flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-white bg-surface-2 text-secondary">
            <span className={`w-3 h-3 rounded-full mr-2 ${statusColor}`} />
            <span className="capitalize">{epic.status?.replace('_', ' ') || 'Todo'}</span>
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-tertiary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>{epicIssues?.length || 0} task{(epicIssues?.length || 0) !== 1 ? 's' : ''} linked to this epic</span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-7 py-6">
        {/* Action bar */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-secondary">Tasks</h3>
          {mode === 'view' && (
            <div className="flex gap-2">
              <button
                onClick={() => setMode('create-task')}
                className="flex items-center gap-1.5 bg-accent-primary hover:bg-accent-primary-hover text-white text-sm font-medium px-3.5 py-1.5 rounded-lg transition-colors shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Create Task
              </button>
              <button
                onClick={() => setMode('add-existing')}
                className="flex items-center gap-1.5 border border-subtle-1 hover:border-blue-400 text-secondary hover:text-accent-primary text-sm font-medium px-3.5 py-1.5 rounded-lg transition-colors"
              >
                Link Existing
              </button>
            </div>
          )}
        </div>

        {/* Create Task inline form */}
        {mode === 'create-task' && (
          <div className="mb-5 p-4 bg-accent-subtle border border-accent-subtle rounded-xl">
            <p className="text-sm font-semibold text-accent-primary mb-2">New Task</p>
            <input
              autoFocus
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTask()}
              placeholder="Task name..."
              className="w-full border border-blue-300 rounded-lg px-3 py-2 text-sm text-primary outline-none focus:ring-2 focus:ring-blue-400 bg-layer-1 mb-2"
              disabled={isSubmitting}
            />
            {submitError && <p className="text-xs text-danger-primary mb-2">{submitError}</p>}
            <div className="flex gap-2">
              <button
                onClick={handleCreateTask}
                disabled={isSubmitting || !taskName.trim()}
                className="bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                {isSubmitting ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={resetForm}
                className="text-sm text-tertiary hover:text-secondary px-3 py-1.5 rounded-lg border border-subtle hover:border-subtle-1 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Link Existing inline form */}
        {mode === 'add-existing' && (
          <div className="mb-5 p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <p className="text-sm font-semibold text-slate-700 mb-2">Link Existing Task</p>
            <input
              autoFocus
              type="text"
              value={existingIssueId}
              onChange={(e) => setExistingIssueId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddExisting()}
              placeholder="Paste issue UUID..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-primary outline-none focus:ring-2 focus:ring-slate-400 bg-layer-1 mb-2 font-mono"
              disabled={isSubmitting}
            />
            {submitError && <p className="text-xs text-danger-primary mb-2">{submitError}</p>}
            <div className="flex gap-2">
              <button
                onClick={handleAddExisting}
                disabled={isSubmitting || !existingIssueId.trim()}
                className="bg-slate-700 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
              >
                {isSubmitting ? 'Linking...' : 'Link'}
              </button>
              <button
                onClick={resetForm}
                className="text-sm text-tertiary hover:text-secondary px-3 py-1.5 rounded-lg border border-subtle hover:border-subtle-1 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Task list */}
        {isLoading ? (
          <div className="text-center py-12 text-tertiary opacity-50 text-sm">Loading tasks…</div>
        ) : error ? (
          <div className="p-4 bg-danger-subtle text-danger-primary rounded-lg text-sm">Failed to load tasks.</div>
        ) : !epicIssues || epicIssues.length === 0 ? (
          <div className="text-center py-14 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <svg className="w-10 h-10 mx-auto text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-tertiary font-medium">No tasks yet</p>
            <p className="text-sm text-tertiary opacity-50 mt-1">Click <strong>Create Task</strong> above to add one.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 border border-subtle rounded-xl overflow-hidden">
            {epicIssues.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center justify-between px-4 py-3 bg-layer-1 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-accent-primary flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-primary">
                      {item.issue_detail.name || `Task ${item.issue_detail.sequence_id}`}
                    </p>
                    <p className="text-xs text-tertiary opacity-50 font-mono mt-0.5">
                      {item.issue_detail.id.split('-')[0]}…
                    </p>
                  </div>
                </div>
                <a
                  href={`/${workspaceSlug}/browse/${item.issue_detail.id}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-blue-500 hover:underline"
                >
                  Open ↗
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
