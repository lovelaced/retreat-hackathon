'use client';

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Loader2,
  Check,
  Github,
  ExternalLink,
  Users,
  FileText,
  Tag,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useHackathonContract } from '@/hooks/useHackathonContract';
import { ProjectMetadata, stringifyProjectMetadata } from '@/lib/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Form validation schema
const projectFormSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100, 'Name is too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(500, 'Description is too long'),
  category: z.string().min(1, 'Category is required'),
  teamMembers: z.array(
    z.object({
      name: z.string().min(1, 'Team member name is required'),
    })
  ).min(1, 'At least one team member is required'),
  githubUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  demoUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type ProjectFormData = z.infer<typeof projectFormSchema>;

const DRAFT_KEY = 'hackathon-project-draft';

type Step = 'basic' | 'team' | 'review';

interface AddProjectDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function AddProjectDialog({ trigger, onSuccess }: AddProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>('basic');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addProject } = useHackathonContract();

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isValid },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      category: '',
      teamMembers: [{ name: '' }],
      githubUrl: '',
      demoUrl: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'teamMembers',
  });

  const formData = watch();

  // Auto-save draft to localStorage
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [formData, open]);

  // Load draft on mount
  useEffect(() => {
    if (open) {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        try {
          const parsedDraft = JSON.parse(draft) as Partial<ProjectFormData>;
          Object.keys(parsedDraft).forEach((key) => {
            const value = parsedDraft[key as keyof ProjectFormData];
            if (value !== undefined) {
              setValue(key as keyof ProjectFormData, value);
            }
          });
          toast.info('Draft loaded from previous session');
        } catch {
          // Ignore invalid draft
        }
      }
    }
  }, [open, setValue]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentStep('basic');
  };

  const handleReset = () => {
    reset();
    clearDraft();
    setCurrentStep('basic');
    toast.success('Form cleared');
  };

  const onSubmit = async (data: ProjectFormData) => {
    try {
      setIsSubmitting(true);

      // Build metadata
      const metadata: ProjectMetadata = {
        name: data.name,
        description: data.description,
        category: data.category,
        teamMembers: data.teamMembers.map((tm) => tm.name),
        githubUrl: data.githubUrl || undefined,
        demoUrl: data.demoUrl || undefined,
      };

      // Submit to contract
      await addProject(stringifyProjectMetadata(metadata));

      toast.success('Project added successfully!');

      // Clear form and draft
      reset();
      clearDraft();
      handleClose();
      onSuccess?.();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add project';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 'basic') setCurrentStep('team');
    else if (currentStep === 'team') setCurrentStep('review');
  };

  const prevStep = () => {
    if (currentStep === 'review') setCurrentStep('team');
    else if (currentStep === 'team') setCurrentStep('basic');
  };

  const canProceed = () => {
    if (currentStep === 'basic') {
      return formData.name && formData.description && formData.category && !errors.name && !errors.description && !errors.category;
    }
    if (currentStep === 'team') {
      return formData.teamMembers.length > 0 && formData.teamMembers.every((tm) => tm.name) && !errors.teamMembers;
    }
    return isValid;
  };

  const steps: { id: Step; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'basic', label: 'Basic Info', icon: FileText },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'review', label: 'Review', icon: Check },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-[var(--color-neon-pink)] hover:bg-[var(--color-neon-pink)]/90">
            <Plus className="mr-2 h-4 w-4" />
            Add Project
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="h-px w-8 bg-[var(--color-pink)]" />
            <DialogTitle className="text-2xl font-bold text-[var(--color-foreground)]">
              Submit Project
            </DialogTitle>
          </div>
          <DialogDescription className="text-[var(--color-text-secondary)] text-sm">
            Share your hackathon project with the community
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-4 mb-4 px-4">
          {steps.map((step, index) => {
            const isActive = step.id === currentStep;
            const isCompleted = steps.findIndex((s) => s.id === currentStep) > index;
            const Icon = step.icon;

            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all duration-300',
                      isActive && 'border-[var(--color-pink)] bg-[var(--color-pink)] text-white',
                      isCompleted && 'border-[var(--color-cyan)] bg-[var(--color-cyan-bg)] text-[var(--color-cyan)]',
                      !isActive && !isCompleted && 'border-[var(--color-border)] bg-[var(--color-surface-sunken)] text-[var(--color-text-tertiary)]'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-medium tracking-wider uppercase whitespace-nowrap',
                      isActive && 'text-[var(--color-pink)]',
                      isCompleted && 'text-[var(--color-cyan)]',
                      !isActive && !isCompleted && 'text-[var(--color-text-tertiary)]'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 max-w-[80px] h-0.5 mt-[-20px] transition-all duration-300">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        isCompleted ? 'bg-[var(--color-cyan)]' : 'bg-[var(--color-border)]'
                      )}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Info */}
            {currentStep === 'basic' && (
              <motion.div
                key="basic"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="name">Project Name *</Label>
                  <Input
                    id="name"
                    {...register('name')}
                    placeholder="Enter project name"
                    className={cn(
                      errors.name && 'border-[var(--color-error)]'
                    )}
                  />
                  {errors.name && (
                    <p className="text-sm text-[var(--color-error)]">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-gray-300)]" />
                    <Input
                      id="category"
                      {...register('category')}
                      placeholder="e.g., AI/ML, Web3, IoT"
                      className={cn(
                        'pl-10',
                        errors.category && 'border-[var(--color-error)]'
                      )}
                    />
                  </div>
                  {errors.category && (
                    <p className="text-sm text-[var(--color-error)]">{errors.category.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    {...register('description')}
                    placeholder="Describe your project..."
                    rows={5}
                    className={cn(
                      errors.description && 'border-[var(--color-error)]'
                    )}
                  />
                  <div className="flex justify-between text-xs text-[var(--color-gray-300)]">
                    <span>{errors.description?.message || ''}</span>
                    <span>{formData.description?.length || 0}/500</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="githubUrl">GitHub URL</Label>
                  <div className="relative">
                    <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-gray-300)]" />
                    <Input
                      id="githubUrl"
                      {...register('githubUrl')}
                      placeholder="https://github.com/username/repo"
                      className={cn(
                        'pl-10',
                        errors.githubUrl && 'border-[var(--color-error)]'
                      )}
                    />
                  </div>
                  {errors.githubUrl && (
                    <p className="text-sm text-[var(--color-error)]">{errors.githubUrl.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="demoUrl">Demo URL</Label>
                  <div className="relative">
                    <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-gray-300)]" />
                    <Input
                      id="demoUrl"
                      {...register('demoUrl')}
                      placeholder="https://demo.example.com"
                      className={cn(
                        'pl-10',
                        errors.demoUrl && 'border-[var(--color-error)]'
                      )}
                    />
                  </div>
                  {errors.demoUrl && (
                    <p className="text-sm text-[var(--color-error)]">{errors.demoUrl.message}</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 2: Team */}
            {currentStep === 'team' && (
              <motion.div
                key="team"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label>Team Members *</Label>
                  <p className="text-sm text-[var(--color-gray-300)]">
                    Add all team members who worked on this project
                  </p>
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <Input
                        {...register(`teamMembers.${index}.name`)}
                        placeholder={`Team member ${index + 1}`}
                        className={cn(
                          errors.teamMembers?.[index]?.name && 'border-[var(--color-error)]'
                        )}
                      />
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => remove(index)}
                          className="border-[var(--color-error)] text-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ name: '' })}
                  className="w-full border-dashed border-[var(--color-neon-cyan)] text-[var(--color-neon-cyan)] hover:bg-[var(--color-neon-cyan)]/10"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Team Member
                </Button>
              </motion.div>
            )}

            {/* Step 3: Review */}
            {currentStep === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="rounded-lg border border-[var(--color-gray-500)] bg-[var(--color-background-primary)] p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                    {formData.name}
                  </h3>

                  <div>
                    <Badge variant="outline" className="border-[var(--color-neon-lime)] text-[var(--color-neon-lime)]">
                      {formData.category}
                    </Badge>
                  </div>

                  <p className="text-sm text-[var(--color-gray-100)] leading-relaxed">
                    {formData.description}
                  </p>

                  {formData.teamMembers.length > 0 && (
                    <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-center gap-2 text-xs text-[var(--color-gray-200)] mb-2">
                        <Users className="h-3.5 w-3.5" />
                        <span className="font-medium">Team</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.teamMembers.map((member, index) => (
                          member.name && (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="bg-[var(--color-background-elevated)] border border-[var(--color-gray-400)]"
                            >
                              {member.name}
                            </Badge>
                          )
                        ))}
                      </div>
                    </div>
                  )}

                  {(formData.githubUrl || formData.demoUrl) && (
                    <div className="pt-4 border-t border-[var(--color-gray-500)] flex gap-3">
                      {formData.githubUrl && (
                        <a
                          href={formData.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-[var(--color-neon-cyan)] hover:underline"
                        >
                          <Github className="h-4 w-4" />
                          GitHub
                        </a>
                      )}
                      {formData.demoUrl && (
                        <a
                          href={formData.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-[var(--color-neon-pink)] hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Demo
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-sm text-[var(--color-gray-300)] text-center">
                  Review your project details before submitting
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between items-center pt-4 border-t mt-4" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex gap-3">
              {currentStep !== 'basic' && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  className="border-2 border-[var(--color-border)] hover:border-[var(--color-cyan)] hover:bg-[var(--color-cyan-bg)] text-[var(--color-foreground)]"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                className="text-[var(--color-text-tertiary)] hover:text-[var(--color-foreground)]"
              >
                Clear Form
              </Button>
            </div>

            {currentStep !== 'review' ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!canProceed()}
                className="btn-premium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || !isValid}
                className="btn-premium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Submit
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
