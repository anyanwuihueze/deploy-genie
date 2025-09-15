'use client';

import { useEffect, useReducer } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Github, Loader2, Sparkles, Wand2 } from 'lucide-react';

import type { Deployment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import EnvEditor from './env-editor';

type RepoScannerProps = {
  addDeployment: (deployment: Omit<Deployment, 'id'>) => void;
};

const FormSchema = z.object({
  githubRepoUrl: z.string().url({ message: 'Please enter a valid GitHub repo URL.' }),
});

type State =
  | { status: 'idle' }
  | { status: 'scanning'; url: string }
  | { status: 'env_ready'; url: string; framework: string; suggestions: string[] }
  | { status: 'deploying'; url: string; framework: string }
  | { status: 'deployed'; url: string; framework: string; deployedUrl: string }
  | { status: 'error'; message: string };

type Action =
  | { type: 'SCAN'; payload: string }
  | { type: 'SCAN_SUCCESS'; payload: { framework: string, suggestions: string[] } }
  | { type: 'DEPLOY'; payload: { [key: string]: string } }
  | { type: 'DEPLOY_SUCCESS'; payload: string }
  | { type: 'FAIL'; payload: string }
  | { type: 'RESET' };

const initialState: State = { status: 'idle' };

function scannerReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SCAN':
      return { status: 'scanning', url: action.payload };
    case 'SCAN_SUCCESS':
      if (state.status === 'scanning') {
        return { status: 'env_ready', url: state.url, framework: action.payload.framework, suggestions: action.payload.suggestions };
      }
      return state;
    case 'DEPLOY':
      if (state.status === 'env_ready') {
        return { ...state, status: 'deploying' };
      }
      return state;
    case 'DEPLOY_SUCCESS':
      if (state.status === 'deploying') {
        return { ...state, status: 'deployed', deployedUrl: action.payload };
      }
      return state;
    case 'FAIL':
      return { status: 'error', message: action.payload };
    case 'RESET':
      return { status: 'idle' };
    default:
      return state;
  }
}

export default function RepoScanner({ addDeployment }: RepoScannerProps) {
  const [scannerState, dispatchScanner] = useReducer(scannerReducer, initialState);
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { githubRepoUrl: '' },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    dispatchScanner({ type: 'SCAN', payload: data.githubRepoUrl });
    try {
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deploy', repoUrl: data.githubRepoUrl }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to analyze repository');
      }
      dispatchScanner({ type: 'SCAN_SUCCESS', payload: { framework: result.framework, suggestions: result.envVarsRequired } });
    } catch (error: any) {
      const message = error.message || 'An unexpected error occurred.';
      dispatchScanner({ type: 'FAIL', payload: message });
      toast({ variant: 'destructive', title: 'Analysis Failed', description: message });
    }
  }

  const handleDeploy = async (envVars: { key: string; value: string }[]) => {
    const env = envVars.reduce((acc, { key, value }) => ({ ...acc, [key]: value }), {});
    dispatchScanner({ type: 'DEPLOY', payload: env });
    
    try {
      const response = await fetch('/api/deploy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'provide_env', env }),
      });
      const result = await response.json();

       if (!response.ok) {
        throw new Error(result.error || 'Failed to deploy project');
      }

      if (scannerState.status === 'env_ready' || scannerState.status === 'deploying') {
         const newDeployment = {
          url: result.url,
          commitSha: 'a1b2c3d', // This would come from the MCP response
          createdAt: new Date(),
          status: 'Ready' as const,
          framework: scannerState.framework,
        };
        addDeployment(newDeployment);
        dispatchScanner({ type: 'DEPLOY_SUCCESS', payload: result.url });
        toast({ title: 'Deployment Successful!', description: 'Your project is now live.' });
      }
    } catch (error: any) {
       const message = error.message || 'An unexpected error occurred during deployment.';
       dispatchScanner({ type: 'FAIL', payload: message });
       toast({ variant: 'destructive', title: 'Deployment Failed', description: message });
    }
  };

  const reset = () => {
    form.reset();
    dispatchScanner({ type: 'RESET' });
  };

  const isProcessing = scannerState.status === 'scanning';

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="w-6 h-6 text-primary" />
          Deploy a New Project
        </CardTitle>
        <CardDescription>
          Paste a public GitHub repository URL to start the magic.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-4">
            <FormField
              control={form.control}
              name="githubRepoUrl"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="sr-only">GitHub Repository URL</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Github className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-muted-foreground" />
                      <Input
                        placeholder="https://github.com/user/repo"
                        {...field}
                        className="pl-9"
                        disabled={scannerState.status !== 'idle'}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={scannerState.status !== 'idle'} className="h-10">
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span className="hidden sm:inline">Start Deployment</span>
                  <span className="sm:hidden">Deploy</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>
        </Form>
        <AnimatePresence>
          {scannerState.status !== 'idle' && scannerState.status !== 'error' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-4"
            >
              <div className="p-4 border rounded-lg bg-card/50">
                <div className="flex items-center gap-4">
                  {isProcessing || scannerState.status === 'deploying' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-primary" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">
                      {isProcessing ? 'Analyzing Repository...' : 
                      scannerState.status === 'deploying' ? 'Deployment in Progress...' : 
                      scannerState.status === 'deployed' ? 'Deployment Complete!' :
                      'Analysis Complete'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isProcessing ? 'Detecting framework and dependencies...' :
                       scannerState.status === 'deploying' ? 'Building and deploying your project...' :
                       scannerState.status === 'deployed' ? 'Your project is live!' :
                       `Detected ${scannerState.framework} project. Ready for configuration.`}
                    </p>
                  </div>
                </div>
              </div>

              {scannerState.status === 'env_ready' && (
                <EnvEditor
                  suggestedVariables={scannerState.suggestions}
                  onDeploy={(vars) => handleDeploy(vars)}
                  onReset={reset}
                />
              )}
              {scannerState.status === 'deploying' && (
                 <div className="w-full h-2 rounded-full bg-muted">
                    <motion.div 
                        className="h-2 rounded-full bg-primary"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 3, ease: "linear" }}
                    />
                 </div>
              )}
              {scannerState.status === 'deployed' && (
                <div className="flex flex-col gap-4 sm:flex-row">
                   <Button asChild>
                       <a href={`https://${scannerState.deployedUrl}`} target="_blank" rel="noopener noreferrer">Visit Deployment</a>
                   </Button>
                   <Button variant="secondary" onClick={reset}>Deploy Another</Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
            {scannerState.status === 'error' && (
                 <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 mt-6 border rounded-lg border-destructive/50 bg-destructive/10 text-destructive"
                 >
                    <p className='font-medium'>Error: {scannerState.message}</p>
                    <Button variant="link" className="p-0 mt-2 h-auto text-destructive" onClick={reset}>Try again</Button>
                 </motion.div>
            )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
