'use client';

import Tilt from 'react-parallax-tilt';
import { ExternalLink, Github, Users } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VoteButton } from './VoteButton';
import { ParsedProject } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: ParsedProject;
  className?: string;
  onVoteSuccess?: () => void;
}

export function ProjectCard({ project, className, onVoteSuccess }: ProjectCardProps) {
  const metadata = project.parsedMetadata;

  const projectName = metadata?.name || `Project #${project.id.toString()}`;
  const projectDescription = metadata?.description || 'No description available';
  const teamMembers = metadata?.teamMembers || (metadata?.teamName ? [metadata.teamName] : []);
  const githubUrl = metadata?.githubUrl || metadata?.repoUrl;
  const demoUrl = metadata?.demoUrl;

  return (
    <Tilt
      tiltMaxAngleX={5}
      tiltMaxAngleY={5}
      perspective={1000}
      transitionSpeed={2000}
      glareEnable={true}
      glareMaxOpacity={0.15}
      glareColor="var(--neon-pink)"
      className={cn("h-full", className)}
    >
      <div className="relative h-full group">
        {/* Gradient border on hover */}
        <div className="absolute -inset-[2px] rounded-2xl bg-gradient-to-br from-[var(--color-pink)] via-[var(--color-cyan)] to-[var(--color-lime)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />

        <Card
          className="relative h-full flex flex-col overflow-hidden"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)'
          }}
        >

        {/* Content */}
        <div className="relative z-10">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-3">
                <CardTitle className="text-2xl font-bold text-[var(--color-foreground)] leading-tight group-hover:text-[var(--color-pink)] transition-colors duration-300">
                  {projectName}
                </CardTitle>
              </div>

              {/* Action Links */}
              {(githubUrl || demoUrl) && (
                <div className="flex gap-2 flex-shrink-0">
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "p-2.5 rounded-lg transition-all duration-300",
                        "bg-[var(--color-surface-elevated)] border border-[var(--color-border)]",
                        "hover:border-[var(--color-cyan)] hover:bg-[var(--color-cyan-bg)]",
                        "hover:scale-110"
                      )}
                      aria-label="View GitHub repository"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Github className="h-4 w-4 text-[var(--color-cyan)]" />
                    </a>
                  )}
                  {demoUrl && (
                    <a
                      href={demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "p-2.5 rounded-lg transition-all duration-300",
                        "bg-[var(--color-surface-elevated)] border border-[var(--color-border)]",
                        "hover:border-[var(--color-pink)] hover:bg-[var(--color-pink-bg)]",
                        "hover:scale-110"
                      )}
                      aria-label="View demo"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-4 w-4 text-[var(--color-pink)]" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex-1 space-y-6 pb-6">
            {/* Description */}
            <p className="text-[var(--color-text-secondary)] leading-relaxed line-clamp-3">
              {projectDescription}
            </p>

            {/* Team Section */}
            {teamMembers.length > 0 && (
              <div className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--color-text-tertiary)]">
                  <Users className="h-3.5 w-3.5" />
                  <span className="font-medium">Team</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {teamMembers.map((member, index) => (
                    <Badge
                      key={index}
                      className="bg-[var(--color-cyan-bg)] border border-[var(--color-cyan-border)] text-[var(--color-cyan)] hover:bg-[var(--color-cyan-bg)] text-xs font-medium px-3 py-1"
                    >
                      {member}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <VoteButton
              projectId={Number(project.id)}
              voteCount={Number(project.votes)}
              className="w-full"
              onVoteSuccess={onVoteSuccess}
            />
          </CardFooter>
        </div>

        </Card>

        {/* Glow Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-20 blur-2xl pointer-events-none rounded-2xl">
          <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-[var(--color-pink)] opacity-30" />
          <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-[var(--color-cyan)] opacity-30" />
        </div>
      </div>
    </Tilt>
  );
}
