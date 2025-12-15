import axios, { AxiosInstance } from 'axios';

export interface CoolifyConfig {
  url: string;
  token: string;
}

export interface Project {
  id: number;
  uuid: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: number;
  uuid: string;
  name: string;
  description?: string;
  fqdn?: string;
  git_repository?: string;
  git_branch?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Environment {
  id: number;
  key: string;
  value: string;
  is_preview: boolean;
  is_build_time: boolean;
}

export interface DeploymentLog {
  id: number;
  status: string;
  message: string;
  created_at: string;
}

export class CoolifyClient {
  private client: AxiosInstance;

  constructor(config: CoolifyConfig) {
    this.client = axios.create({
      baseURL: `${config.url}/api/v1`,
      headers: {
        'Authorization': `Bearer ${config.token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000
    });
  }

  // Project Management
  async listProjects(): Promise<Project[]> {
    const response = await this.client.get('/projects');
    return response.data;
  }

  async getProject(uuid: string): Promise<Project> {
    const response = await this.client.get(`/projects/${uuid}`);
    return response.data;
  }

  async createProject(name: string, description?: string): Promise<Project> {
    const response = await this.client.post('/projects', { name, description });
    return response.data;
  }

  async deleteProject(uuid: string): Promise<void> {
    await this.client.delete(`/projects/${uuid}`);
  }

  // Application Management
  async listApplications(projectUuid: string): Promise<Application[]> {
    const response = await this.client.get(`/projects/${projectUuid}/applications`);
    return response.data;
  }

  async getApplication(uuid: string): Promise<Application> {
    const response = await this.client.get(`/applications/${uuid}`);
    return response.data;
  }

  async createApplication(projectUuid: string, data: {
    name: string;
    description?: string;
    git_repository?: string;
    git_branch?: string;
  }): Promise<Application> {
    const response = await this.client.post(`/projects/${projectUuid}/applications`, data);
    return response.data;
  }

  async updateApplication(uuid: string, data: Partial<Application>): Promise<Application> {
    const response = await this.client.patch(`/applications/${uuid}`, data);
    return response.data;
  }

  async deleteApplication(uuid: string): Promise<void> {
    await this.client.delete(`/applications/${uuid}`);
  }

  // Deployment Management
  async deployApplication(uuid: string, force?: boolean): Promise<{ deployment_uuid: string }> {
    const response = await this.client.post(`/applications/${uuid}/deploy`, { force });
    return response.data;
  }

  async getDeploymentLogs(deploymentUuid: string): Promise<DeploymentLog[]> {
    const response = await this.client.get(`/deployments/${deploymentUuid}/logs`);
    return response.data;
  }

  async stopApplication(uuid: string): Promise<void> {
    await this.client.post(`/applications/${uuid}/stop`);
  }

  async restartApplication(uuid: string): Promise<void> {
    await this.client.post(`/applications/${uuid}/restart`);
  }

  // Environment Variables
  async listEnvironmentVariables(applicationUuid: string): Promise<Environment[]> {
    const response = await this.client.get(`/applications/${applicationUuid}/envs`);
    return response.data;
  }

  async createEnvironmentVariable(applicationUuid: string, data: {
    key: string;
    value: string;
    is_preview?: boolean;
    is_build_time?: boolean;
  }): Promise<Environment> {
    const response = await this.client.post(`/applications/${applicationUuid}/envs`, data);
    return response.data;
  }

  async updateEnvironmentVariable(envId: number, data: {
    value: string;
    is_preview?: boolean;
    is_build_time?: boolean;
  }): Promise<Environment> {
    const response = await this.client.patch(`/envs/${envId}`, data);
    return response.data;
  }

  async deleteEnvironmentVariable(envId: number): Promise<void> {
    await this.client.delete(`/envs/${envId}`);
  }

  // Domain Management
  async updateDomain(uuid: string, fqdn: string): Promise<Application> {
    const response = await this.client.patch(`/applications/${uuid}`, { fqdn });
    return response.data;
  }

  // Server & Resource Info
  async listServers(): Promise<any[]> {
    const response = await this.client.get('/servers');
    return response.data;
  }

  async getServerResources(serverUuid: string): Promise<any> {
    const response = await this.client.get(`/servers/${serverUuid}/resources`);
    return response.data;
  }

  // Health Check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}
