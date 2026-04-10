import { API_BASE_URL } from "@plane/constants";
import { APIService } from "@/services/api.service";

export interface Epic {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  issues_count?: number;
}

export interface EpicIssue {
  id: string;
  epic: string;
  issue: string;
  issue_detail: {
    id: string;
    sequence_id: number;
    project_id: string;
    name?: string;
  };
}

export class EpicService extends APIService {
  constructor() {
    super(API_BASE_URL);
  }

  async getEpics(workspaceSlug: string, projectId: string): Promise<Epic[]> {
    return this.get(`/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/`)
      .then((response) => response?.data?.results || response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async createEpic(workspaceSlug: string, projectId: string, data: Partial<Epic>): Promise<Epic> {
    return this.post(`/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/`, data)
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async getEpicIssues(workspaceSlug: string, projectId: string, epicId: string): Promise<EpicIssue[]> {
    return this.get(`/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/${epicId}/issues/`)
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  async addIssueToEpic(workspaceSlug: string, projectId: string, epicId: string, issueId: string): Promise<EpicIssue> {
    return this.post(`/api/workspaces/${workspaceSlug}/projects/${projectId}/epics/${epicId}/add-issue/`, {
      issue_id: issueId,
    })
      .then((response) => response?.data)
      .catch((error) => {
        throw error?.response?.data;
      });
  }

  /** Create a new issue in the project, then immediately link it to this epic */
  async createTaskInEpic(
    workspaceSlug: string,
    projectId: string,
    epicId: string,
    taskName: string
  ): Promise<EpicIssue> {
    // Step 1: create a standard issue in the project
    const issue = await this.post(`/api/workspaces/${workspaceSlug}/projects/${projectId}/issues/`, {
      name: taskName,
      project: projectId,
    })
      .then((r) => r?.data)
      .catch((e) => { throw e?.response?.data; });

    // Step 2: link the new issue to the epic
    return this.addIssueToEpic(workspaceSlug, projectId, epicId, issue.id);
  }
}

const epicService = new EpicService();
export default epicService;
