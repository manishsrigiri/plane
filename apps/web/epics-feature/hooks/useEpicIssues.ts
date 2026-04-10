import useSWR from 'swr';
import epicService, { EpicIssue } from '../services/epic.service';

export const useEpicIssues = (workspaceSlug?: string, projectId?: string, epicId?: string) => {
  const { data, error, isLoading, mutate } = useSWR<EpicIssue[]>(
    workspaceSlug && projectId && epicId ? `/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/${epicId}/issues/` : null,
    () => epicService.getEpicIssues(workspaceSlug!, projectId!, epicId!)
  );

  return {
    epicIssues: Array.isArray(data) ? data : (data as any)?.results || [],
    isLoading,
    error,
    mutate,
  };
};
