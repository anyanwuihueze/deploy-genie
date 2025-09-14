'use client';

import { useState } from 'react';
import type { Deployment } from '@/lib/types';
import RepoScanner from './repo-scanner';
import DeploymentHistory from './deployment-history';
import { motion } from 'framer-motion';

const initialDeployments: Deployment[] = [
  {
    id: 'dpl_1',
    url: 'my-awesome-app.vercel.app',
    commitSha: 'a1b2c3d',
    createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    status: 'Ready',
    framework: 'Next.js',
  },
  {
    id: 'dpl_2',
    url: 'another-project.vercel.app',
    commitSha: 'e4f5g6h',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    status: 'Error',
    framework: 'Vue',
  },
  {
    id: 'dpl_3',
    url: 'portfolio-preview.vercel.app',
    commitSha: 'i7j8k9l',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    status: 'Ready',
    framework: 'Create React App',
  },
];

export default function HomeClient() {
  const [deployments, setDeployments] =
    useState<Deployment[]>(initialDeployments);

  const addDeployment = (newDeployment: Omit<Deployment, 'id'>) => {
    const deploymentWithId: Deployment = {
      ...newDeployment,
      id: `dpl_${Math.random().toString(36).substr(2, 9)}`,
    };
    setDeployments((prev) => [deploymentWithId, ...prev]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-12"
    >
      <RepoScanner addDeployment={addDeployment} />
      <DeploymentHistory deployments={deployments} />
    </motion.div>
  );
}
