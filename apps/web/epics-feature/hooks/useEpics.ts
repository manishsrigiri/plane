import useSWR from 'swr';
import epicService, { Epic } from '../services/epic.service';

export const useEpics = (workspaceSlug?: string, projectId?: string) => {
  const { data, error, isLoading, mutate } = useSWR<Epic[]>(
    workspaceSlug && projectId ? `/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/` : null,
    () => epicService.getEpics(workspaceSlug!, projectId!)
  );

  return {
    epics: Array.isArray(data) ? data : (data as any)?.results || [],
    isLoading,
    error,
    mutate,
  };
};
