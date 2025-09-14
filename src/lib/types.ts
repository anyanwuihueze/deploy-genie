export type DeploymentStatus = 'Ready' | 'Building' | 'Error' | 'Queued';

export interface Deployment {
  id: string;
  url: string;
  commitSha: string;
  createdAt: Date;
  status: DeploymentStatus;
  framework: string;
}
