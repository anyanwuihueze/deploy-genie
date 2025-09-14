'use server';

import {
  suggestEnvironmentVariables,
  SuggestEnvironmentVariablesInput,
} from '@/ai/flows/suggest-environment-variables';
import { z } from 'zod';

const schema = z.object({
  githubRepoUrl: z.string().url('Please enter a valid GitHub repository URL.'),
});

type SuggestionsState = {
  status: 'error' | 'success';
  message: string;
  suggestions?: string[];
  errors?: {
    githubRepoUrl?: string[];
  };
};

export async function getEnvSuggestions(
  prevState: any,
  formData: FormData
): Promise<SuggestionsState> {
  const validatedFields = schema.safeParse({
    githubRepoUrl: formData.get('githubRepoUrl'),
  });

  if (!validatedFields.success) {
    return {
      status: 'error',
      message: 'Invalid URL submitted.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const input: SuggestEnvironmentVariablesInput = {
      githubRepoUrl: validatedFields.data.githubRepoUrl,
    };
    // Mocking a successful response for demonstration purposes
    // In a real scenario, you would call the AI flow:
    // const result = await suggestEnvironmentVariables(input);
    // For now, let's return some dummy data.
    const mockSuggestions = [
      'NEXT_PUBLIC_API_URL',
      'DATABASE_URL',
      'STRIPE_SECRET_KEY',
      'VERCEL_ACCESS_TOKEN',
    ];
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // To use the actual AI flow, uncomment the line below and remove the mock data.
    // const result = await suggestEnvironmentVariables(input);

    return {
      status: 'success',
      message: 'Analysis complete.',
      // suggestions: result.suggestedVariables,
      suggestions: mockSuggestions
    };
  } catch (e) {
    console.error(e);
    return {
      status: 'error',
      message: 'An unexpected error occurred while analyzing the repository.',
    };
  }
}
