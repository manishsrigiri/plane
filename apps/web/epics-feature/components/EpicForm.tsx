import React, { useState } from 'react';
import epicService from '../services/epic.service';
import { useEpics } from '../hooks/useEpics';

interface EpicFormProps {
  workspaceSlug: string;
  projectId: string;
}

export const EpicForm: React.FC<EpicFormProps> = ({ workspaceSlug, projectId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'todo' | 'in_progress' | 'done'>('todo');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { mutate } = useEpics(workspaceSlug, projectId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await epicService.createEpic(workspaceSlug, projectId, { title, description, status });
      setSuccess('Epic created successfully!');
      setTitle('');
      setDescription('');
      setStatus('todo');
      mutate();
    } catch (err: any) {
      setError(err.message || 'An error occurred creating the epic');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 italic">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-100 font-medium">
          {success}
        </div>
      )}
      
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Epic Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isSubmitting}
          className="w-100 bg-white border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          placeholder="e.g. Core Authentication Engine"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSubmitting}
          rows={4}
          className="w-100 bg-white border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
          placeholder="What's the high-level goal?"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Initial Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
          disabled={isSubmitting}
          className="w-100 bg-white border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer"
        >
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting || !title.trim()}
        className={`w-full py-3 rounded-lg font-bold text-white shadow-sm transition-all ${
          isSubmitting || !title.trim() 
            ? 'bg-gray-200 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700 active:transform active:scale-95'
        }`}
      >
        {isSubmitting ? 'Creating...' : 'Create Epic'}
      </button>
    </form>
  );
};
