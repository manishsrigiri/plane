import React from "react";
import { EpicList } from "../../../../../../../../../epics-feature/components/EpicList";
import type { Route } from "./+types/page";

class DebugErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', background: '#ffebee', color: '#c62828', fontFamily: 'monospace' }}>
          <h2>Unhandled Component Crash:</h2>
          <p><strong>{this.state.error?.name || 'Error'}: {this.state.error?.message || String(this.state.error)}</strong></p>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '11px', marginTop: '1rem' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ProjectEpicsPage({ params }: Route.ComponentProps) {
  const { workspaceSlug, projectId } = params;

  if (!workspaceSlug || !projectId) return null;

  return (
    <DebugErrorBoundary>
      <div className="h-full w-full overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Epics</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage epics and their linked tasks for this project.
            </p>
          </div>
          <EpicList workspaceSlug={workspaceSlug} projectId={projectId} />
        </div>
      </div>
    </DebugErrorBoundary>
  );
}
