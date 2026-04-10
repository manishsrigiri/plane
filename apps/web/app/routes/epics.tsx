"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { EpicForm } from '../../epics-feature/components/EpicForm';
import { EpicList } from '../../epics-feature/components/EpicList';

export default function EpicsPage() {
  const { workspaceSlug, projectId } = useParams() as { workspaceSlug: string; projectId: string };

  return (
    <div className="p-8 max-w-7xl mx-auto font-sans bg-gray-50 min-h-screen">
      <header className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Epics Dashboard</h1>
          <p className="text-gray-500 mt-2">Manage your high-level project goals and child tasks</p>
        </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <aside className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold mb-6">Create New Epic</h2>
            <EpicForm workspaceSlug={workspaceSlug} projectId={projectId} />
          </div>
        </aside>
        
        <main className="lg:col-span-2">
          <EpicList workspaceSlug={workspaceSlug} projectId={projectId} />
        </main>
      </div>
    </div>
  );
}
