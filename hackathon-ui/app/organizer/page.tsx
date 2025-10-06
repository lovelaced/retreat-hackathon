'use client'

import { useAccount } from 'wagmi'
import { useHackathonContract } from '@/hooks/useHackathonContract'
import { AddProjectDialog } from '@/components/features/AddProjectDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Play, Square, Trash2, BarChart3, Plus, Github, ExternalLink, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { parseProjectMetadata } from '@/lib/types'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export default function OrganizerPage() {
  const { address, isConnected } = useAccount()
  const {
    useIsOrganizer,
    useGetAllProjects,
    useIsVotingActive,
    removeProject,
    startVoting,
    stopVoting,
  } = useHackathonContract()

  const { data: isOrganizer, isLoading: isOrganizerLoading } = useIsOrganizer(address)
  const { data: projects, isLoading: projectsLoading } = useGetAllProjects()
  const { data: isVotingActive, isLoading: votingLoading } = useIsVotingActive()

  const [removingId, setRemovingId] = useState<number | null>(null)

  if (!isConnected) {
    return (
      <div className="container mx-auto px-6 md:px-8 py-24">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--color-pink-bg)] border-2 border-[var(--color-pink-border)] flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-[var(--color-pink)]" />
          </div>
          <h2 className="text-h2 text-[var(--color-foreground)]">Connect Wallet</h2>
          <p className="text-[var(--color-text-secondary)]">
            Please connect your wallet to access the organizer dashboard
          </p>
        </div>
      </div>
    )
  }

  if (isOrganizerLoading) {
    return (
      <div className="container mx-auto px-6 md:px-8 py-24">
        <div className="space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid md:grid-cols-3 gap-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    )
  }

  if (!isOrganizer) {
    return (
      <div className="container mx-auto px-6 md:px-8 py-24">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--color-destructive)]/10 border-2 border-[var(--color-destructive)]/30 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-[var(--color-destructive)]" />
          </div>
          <h2 className="text-h2 text-[var(--color-foreground)]">Access Denied</h2>
          <p className="text-[var(--color-text-secondary)]">
            You must be an organizer to access this page. Contact the admin to request access.
          </p>
        </div>
      </div>
    )
  }

  const totalProjects = projects?.length || 0
  const totalVotes = projects?.reduce((sum, p) => sum + Number(p.votes), 0) || 0

  const handleRemoveProject = async (projectId: number) => {
    if (!confirm('Are you sure you want to remove this project?')) return

    setRemovingId(projectId)
    try {
      await removeProject(projectId)
      toast.success('Project removed successfully')
    } catch {
      toast.error('Failed to remove project')
    } finally {
      setRemovingId(null)
    }
  }

  const handleToggleVoting = async () => {
    try {
      if (isVotingActive) {
        await stopVoting()
        toast.success('Voting stopped')
      } else {
        await startVoting()
        toast.success('Voting started')
      }
    } catch {
      toast.error('Failed to toggle voting')
    }
  }

  return (
    <div className="relative min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 -z-10 gradient-mesh opacity-20" />

      <div className="container mx-auto px-6 md:px-8 py-12 md:py-16 space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-px w-12 bg-[var(--color-pink)]" />
            <span className="text-sm uppercase tracking-widest text-[var(--color-text-tertiary)] font-medium">
              Organizer Dashboard
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-h1 text-[var(--color-foreground)]">
                Manage Projects
              </h1>
              <div className="h-1 w-24 bg-[var(--color-pink)] rounded-full mt-4" />
            </div>

            <div className="flex items-center gap-3">
              <AddProjectDialog
                trigger={
                  <button className="btn-premium">
                    <Plus className="h-5 w-5 mr-2" />
                    Add Project
                  </button>
                }
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-pink)] transition-all duration-300">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)] font-medium">
                  Total Projects
                </CardTitle>
                <BarChart3 className="h-5 w-5 text-[var(--color-pink)]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-[var(--color-foreground)]">
                {totalProjects}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-cyan)] transition-all duration-300">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)] font-medium">
                  Total Votes
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-[var(--color-cyan)]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-[var(--color-foreground)]">
                {totalVotes}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-lime)] transition-all duration-300">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)] font-medium">
                  Voting Status
                </CardTitle>
                {votingLoading ? (
                  <div className="h-5 w-5 rounded-full bg-[var(--color-border)] animate-pulse" />
                ) : isVotingActive ? (
                  <div className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-lime)] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-lime)]"></span>
                  </div>
                ) : (
                  <Square className="h-5 w-5 text-[var(--color-text-tertiary)]" />
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-2xl font-bold text-[var(--color-foreground)]">
                {votingLoading ? 'Loading...' : isVotingActive ? 'Active' : 'Not Live'}
              </div>
              <Button
                onClick={handleToggleVoting}
                disabled={votingLoading}
                className={cn(
                  "w-full font-semibold",
                  isVotingActive
                    ? "bg-[var(--color-destructive)] hover:bg-[var(--color-destructive)]/90 text-white"
                    : "bg-[var(--color-lime)] hover:bg-[var(--color-lime-hover)] text-black"
                )}
              >
                {isVotingActive ? (
                  <>
                    <Square className="h-4 w-4 mr-2" />
                    Stop Voting
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Voting
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Projects List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-h2 text-[var(--color-foreground)]">All Projects</h2>
            <Badge variant="outline" className="border-[var(--color-border)] text-[var(--color-text-secondary)]">
              {totalProjects} total
            </Badge>
          </div>

          {projectsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="space-y-4">
              {projects.map((project) => {
                const metadata = parseProjectMetadata(project.metadata)
                const projectId = Number(project.id)
                const isRemoving = removingId === projectId

                return (
                  <Card
                    key={projectId}
                    className="bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-pink)] transition-all duration-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h3 className="text-xl font-bold text-[var(--color-foreground)]">
                                {metadata?.name || `Project #${projectId}`}
                              </h3>
                              {metadata?.teamName && (
                                <Badge className="bg-[var(--color-cyan-bg)] border border-[var(--color-cyan-border)] text-[var(--color-cyan)]">
                                  {metadata.teamName}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="text-2xl font-bold text-[var(--color-foreground)]">
                                  {Number(project.votes)}
                                </div>
                                <div className="text-xs text-[var(--color-text-tertiary)] uppercase tracking-wider">
                                  Votes
                                </div>
                              </div>
                            </div>
                          </div>

                          <p className="text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed">
                            {metadata?.description || 'No description'}
                          </p>

                          <div className="flex items-center gap-3 pt-2">
                            {metadata?.repoUrl && (
                              <a
                                href={metadata.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-[var(--color-cyan)] hover:text-[var(--color-cyan-hover)] transition-colors"
                              >
                                <Github className="h-4 w-4" />
                                <span>Repository</span>
                              </a>
                            )}
                            {metadata?.demoUrl && (
                              <a
                                href={metadata.demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-[var(--color-pink)] hover:text-[var(--color-pink-hover)] transition-colors"
                              >
                                <ExternalLink className="h-4 w-4" />
                                <span>Demo</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <Button
                          onClick={() => handleRemoveProject(projectId)}
                          disabled={isRemoving}
                          variant="outline"
                          className="border-2 border-[var(--color-border)] hover:border-[var(--color-destructive)] hover:bg-[var(--color-destructive)]/10 hover:text-[var(--color-destructive)]"
                        >
                          {isRemoving ? (
                            <>
                              <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                              Removing...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4 mr-2" />
                              Remove
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
              <CardContent className="py-16 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[var(--color-surface-sunken)] flex items-center justify-center">
                  <BarChart3 className="h-8 w-8 text-[var(--color-text-tertiary)]" />
                </div>
                <h3 className="text-xl font-semibold text-[var(--color-foreground)] mb-2">
                  No Projects Yet
                </h3>
                <p className="text-[var(--color-text-secondary)] mb-6">
                  Start by adding your first hackathon project
                </p>
                <AddProjectDialog
                  trigger={
                    <button className="btn-premium">
                      <Plus className="h-5 w-5 mr-2" />
                      Add First Project
                    </button>
                  }
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
