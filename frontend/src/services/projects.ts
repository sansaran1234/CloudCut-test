const API_URL = 'http://localhost:8080';

export interface Project {
  id: string;
  user_id: string;
  name: string;
  resolution: string;
}

export interface FullProject {
  project: Project;
  assets: any[];
  clips: any[];
}

export interface ExportJob {
  job_id: string;
  status: string;
}

export const projectService = {
  async list(): Promise<Project[]> {
    const response = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
    });
    return response.json();
  },

  async create(name: string, userId: string): Promise<Project> {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      },
      body: JSON.stringify({ name, user_id: userId }),
    });
    return response.json();
  },

  async getFull(id: string): Promise<FullProject> {
    const response = await fetch(`${API_URL}/projects/${id}/full`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` }
    });
    return response.json();
  },

  async syncClips(id: string, clips: any[]): Promise<void> {
    const response = await fetch(`${API_URL}/projects/${id}/clips`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      },
      body: JSON.stringify({ clips }),
    });
    if (!response.ok) throw new Error('Failed to sync clips');
  },

  async export(projectId: string, outputFormat: string = 'mp4'): Promise<ExportJob> {
    const response = await fetch(`${API_URL}/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      },
      body: JSON.stringify({ project_id: projectId, output_format: outputFormat }),
    });
    if (!response.ok) throw new Error('Failed to start export');
    return response.json();
  }
};
