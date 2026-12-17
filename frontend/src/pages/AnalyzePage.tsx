import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navbar } from '../components/layout/Navbar';
import { Button, Card, Input, Select } from '../components/ui';
import { PROVIDERS, MODELS_BY_PROVIDER } from '../lib/models';
import { TASK_TYPE_LABELS, QUALITY_REQUIREMENT_LABELS, PROVIDER_LABELS } from '../types';
import { Plus, Trash2, Copy, Sparkles, ArrowRight } from 'lucide-react';

const WorkloadSchema = z.object({
  workloads: z.array(z.object({
    provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
    modelId: z.string().min(1),
    monthlyRequests: z.number().min(1),
    avgInputTokens: z.number().min(1),
    avgOutputTokens: z.number().min(1),
    taskType: z.enum(['chat', 'classification', 'summarization', 'code_generation', 'rag_qa', 'agentic']),
    qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
    repeatedPrefixPercent: z.number().min(0).max(100),
    batchEligiblePercent: z.number().min(0).max(100),
  })),
});

type FormData = z.infer<typeof WorkloadSchema>;

export function AnalyzePage() {
  const navigate = useNavigate();
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(WorkloadSchema),
    defaultValues: {
      workloads: [{
        provider: 'openai',
        modelId: 'gpt-4o',
        monthlyRequests: 10000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixPercent: 20,
        batchEligiblePercent: 10,
      }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'workloads' });
  const watchedWorkloads = watch('workloads');

  const getModelOptions = (provider: string) => {
    return (MODELS_BY_PROVIDER[provider as keyof typeof MODELS_BY_PROVIDER] || []).map(m => ({
      value: m.id,
      label: m.displayName,
    }));
  };

  const handleAiExtract = async () => {
    if (!aiText.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiText }),
      });
      const data = await res.json();
      if (data.success && data.data.workloads.length > 0) {
        setValue('workloads', data.data.workloads);
      }
    } catch (e) {
      console.error('AI extraction failed:', e);
    } finally {
      setAiLoading(false);
    }
  };

  const onSubmit = (data: FormData) => {
    localStorage.setItem('costforge_workloads', JSON.stringify(data.workloads));
    navigate('/results');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Analyze Your LLM Costs</h1>
            <p className="text-slate-600">Enter your workloads manually or describe them in plain English</p>
          </div>

          {/* AI Extraction */}
          <Card className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-slate-900">AI-Powered Workload Extraction</h2>
            </div>
            <textarea
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              placeholder="Describe your LLM usage in plain English. Example: 'We use GPT-4 for customer support chat, about 50,000 messages per month with 1000 tokens input and 300 output. We also classify tickets nightly with 200,000 requests.'"
              className="w-full h-32 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 resize-none"
            />
            <div className="flex justify-end mt-3">
              <Button variant="secondary" onClick={handleAiExtract} loading={aiLoading}>
                Extract Workloads
              </Button>
            </div>
          </Card>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-6">
              {fields.map((field, index) => (
                <Card key={field.id}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">Workload #{index + 1}</h3>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => append({ ...watchedWorkloads[index], provider: watchedWorkloads[index].provider })}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Select
                      label="Provider"
                      {...register(`workloads.${index}.provider`)}
                      options={PROVIDERS.map(p => ({ value: p, label: PROVIDER_LABELS[p] }))}
                    />
                    <Select
                      label="Model"
                      {...register(`workloads.${index}.modelId`)}
                      options={getModelOptions(watchedWorkloads[index]?.provider || 'openai')}
                    />
                    <Input
                      label="Monthly Requests"
                      type="number"
                      {...register(`workloads.${index}.monthlyRequests`, { valueAsNumber: true })}
                      error={errors.workloads?.[index]?.monthlyRequests?.message}
                    />
                    <Input
                      label="Avg Input Tokens"
                      type="number"
                      {...register(`workloads.${index}.avgInputTokens`, { valueAsNumber: true })}
                      hint="Tokens sent per request"
                    />
                    <Input
                      label="Avg Output Tokens"
                      type="number"
                      {...register(`workloads.${index}.avgOutputTokens`, { valueAsNumber: true })}
                    />
                    <Select
                      label="Task Type"
                      {...register(`workloads.${index}.taskType`)}
                      options={Object.entries(TASK_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
                    />
                    <Select
                      label="Quality Requirement"
                      {...register(`workloads.${index}.qualityRequirement`)}
                      options={Object.entries(QUALITY_REQUIREMENT_LABELS).map(([value, label]) => ({ value, label }))}
                    />
                    <Input
                      label="Repeated Prefix %"
                      type="number"
                      {...register(`workloads.${index}.repeatedPrefixPercent`, { valueAsNumber: true })}
                      hint="System prompts, context"
                    />
                    <Input
                      label="Batch Eligible %"
                      type="number"
                      {...register(`workloads.${index}.batchEligiblePercent`, { valueAsNumber: true })}
                      hint="Can wait 24 hours"
                    />
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex justify-between mt-8">
              <Button
                type="button"
                variant="secondary"
                onClick={() => append({
                  provider: 'openai',
                  modelId: 'gpt-4o-mini',
                  monthlyRequests: 5000,
                  avgInputTokens: 300,
                  avgOutputTokens: 100,
                  taskType: 'classification',
                  qualityRequirement: 'cheapest_that_works',
                  repeatedPrefixPercent: 10,
                  batchEligiblePercent: 50,
                })}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Workload
              </Button>
              <Button type="submit" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Calculate Savings
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
