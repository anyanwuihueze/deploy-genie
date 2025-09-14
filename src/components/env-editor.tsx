'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { PlusCircle, Rocket, Trash2, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel } from './ui/form';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

const envVarSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.string().min(1, 'Value is required'),
});

const formSchema = z.object({
  envVars: z.array(envVarSchema),
});

type EnvEditorProps = {
  suggestedVariables: string[];
  onDeploy: (envVars: z.infer<typeof formSchema>['envVars']) => void;
  onReset: () => void;
};

export default function EnvEditor({ suggestedVariables, onDeploy, onReset }: EnvEditorProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      envVars: suggestedVariables.map((key) => ({ key, value: '' })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'envVars',
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    onDeploy(data.envVars);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Configure Environment</CardTitle>
          <CardDescription>
            The AI has suggested these variables. Add values and any others needed for your project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-start gap-4">
                    <FormField
                      control={form.control}
                      name={`envVars.${index}.key`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel className="sr-only">Key</FormLabel>
                          <FormControl>
                            <Input placeholder="VARIABLE_NAME" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`envVars.${index}.value`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel className="sr-only">Value</FormLabel>
                          <FormControl>
                            <Input placeholder="Value" {...field} type="password" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-1 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ key: '', value: '' })}
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Variable
              </Button>

              <Separator />

              <div className="flex justify-between">
                 <Button type="button" variant="ghost" onClick={onReset}>
                   <XCircle className="w-4 h-4 mr-2" />
                   Cancel
                 </Button>
                <Button type="submit">
                  <Rocket className="w-4 h-4 mr-2" />
                  Deploy to Vercel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
