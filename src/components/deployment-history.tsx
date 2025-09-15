'use client';

import type { Deployment, DeploymentStatus } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { ExternalLink, GitCommitHorizontal, History } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

type DeploymentHistoryProps = {
  deployments: Deployment[];
};

const StatusBadge = ({ status }: { status: DeploymentStatus }) => {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          'h-2.5 w-2.5 rounded-full',
          status === 'Ready' && 'bg-green-500',
          status === 'Building' && 'bg-blue-500 animate-pulse',
          status === 'Queued' && 'bg-yellow-500',
          status === 'Error' && 'bg-red-500'
        )}
      />
      <span className="text-sm text-muted-foreground">{status}</span>
    </div>
  );
};

const TimeAgo = ({ date }: { date: Date }) => {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    // This runs only on the client, after hydration
    const update = () => setTime(formatDistanceToNow(date, { addSuffix: true }));
    
    update(); // Set initial time
    
    const interval = setInterval(update, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [date]);

  // Render a placeholder on the server and during initial client render
  if (time === null) {
    return <span className="text-sm text-muted-foreground">...</span>;
  }

  return <span className="text-sm text-muted-foreground">{time}</span>;
}


export default function DeploymentHistory({ deployments }: DeploymentHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-6 h-6 text-accent" />
          Deployment History
        </CardTitle>
        <CardDescription>
          A log of your recent deployment activities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead className='hidden md:table-cell'>Framework</TableHead>
                <TableHead>Commit</TableHead>
                <TableHead className='hidden sm:table-cell'>Age</TableHead>
                <TableHead className="text-right">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deployments.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No deployments yet.
                    </TableCell>
                </TableRow>
              ) : (
                deployments.map((deployment) => (
                    <TableRow key={deployment.id}>
                    <TableCell>
                        <StatusBadge status={deployment.status} />
                    </TableCell>
                    <TableCell className='hidden md:table-cell'>
                        <Badge variant="secondary">{deployment.framework}</Badge>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2 font-mono text-sm">
                            <GitCommitHorizontal className="w-4 h-4 text-muted-foreground" />
                            <span>{deployment.commitSha}</span>
                        </div>
                    </TableCell>
                    <TableCell className='hidden sm:table-cell'>
                        <TimeAgo date={deployment.createdAt} />
                    </TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="icon" asChild>
                        <a
                            href={`https://${deployment.url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit deployment ${deployment.url}`}
                        >
                            <ExternalLink className="w-4 h-4" />
                        </a>
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
