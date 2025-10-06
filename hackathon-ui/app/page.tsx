'use client'

import { useHackathonContract } from '@/hooks/useHackathonContract'
import { ProjectList } from '@/components/features/ProjectList'
import { AddProjectDialog } from '@/components/features/AddProjectDialog'
import { Plus, Zap, Pause } from 'lucide-react'
import { useAccount } from 'wagmi'

export default function Home() {
  const { useIsVotingActive, useGetProjectCount, useGetAllProjects } = useHackathonContract()
  const { data: isVotingActive, isLoading: votingLoading } = useIsVotingActive()
  const { data: projectCount } = useGetProjectCount()
  const { data: projects } = useGetAllProjects()
  const { isConnected } = useAccount()

  // Calculate real stats
  const totalVotes = projects?.reduce((sum, p) => sum + Number(p.votes), 0) || 0
  const topProjects = projects
    ? [...projects]
        .sort((a, b) => Number(b.votes) - Number(a.votes))
        .slice(0, 3)
    : []

  return (
    <div className="relative">
      {/* Background Gradient Mesh */}
      <div className="fixed inset-0 -z-10 gradient-mesh opacity-30" />

      {/* Hero Section - Asymmetric Layout */}
      <section className="container mx-auto px-6 md:px-8 pt-16 md:pt-24 pb-24 md:pb-32">
        <div className="grid grid-cols-12 gap-8 items-center min-h-[70vh]">
          {/* Left: Content */}
          <div className="col-span-12 lg:col-span-7 space-y-8">
            {/* Eyebrow */}
            <div className="flex items-center gap-3">
              <div className="h-px w-12 bg-[var(--color-pink)]" />
              <span className="text-sm uppercase tracking-widest text-[var(--color-text-tertiary)] font-medium">
                On-Chain Voting
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-hero text-[var(--color-foreground)]">
              Hackathon
              <br />
              <span className="text-gradient animate-gradient">Projects</span>
            </h1>

            {/* Description */}
            <p className="text-body-lg text-[var(--color-text-secondary)] max-w-xl leading-relaxed">
              Submit your project and vote for your favorites — powered by Polkadot.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              {isConnected && (
                <AddProjectDialog
                  trigger={
                    <button className="btn-premium group">
                      <Plus className="h-5 w-5 mr-2 inline-block group-hover:rotate-90 transition-transform duration-300" />
                      Submit Project
                    </button>
                  }
                />
              )}

              {!isConnected && (
                <p className="text-sm text-[var(--color-text-tertiary)]">
                  Connect wallet to submit projects and vote
                </p>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-8 pt-12">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-8 bg-[var(--color-pink)] rounded-full" />
                  <div>
                    <div className="text-3xl font-bold text-[var(--color-foreground)]">
                      {projectCount !== undefined ? Number(projectCount) : '-'}
                    </div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-tertiary)]">
                      Projects
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-8 bg-[var(--color-cyan)] rounded-full" />
                  <div>
                    <div className="text-3xl font-bold text-[var(--color-foreground)]">
                      {totalVotes}
                    </div>
                    <div className="text-xs uppercase tracking-wider text-[var(--color-text-tertiary)]">
                      Total Votes
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Stats Card */}
          <div className="col-span-12 lg:col-span-5 relative h-96 hidden lg:block">
            {/* Glassmorphic Card */}
            <div className="absolute inset-0 glass-strong rounded-2xl p-8 space-y-8 animate-float border border-[var(--color-border)]">
              {/* Live Status */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[var(--color-text-tertiary)]">
                  <Zap className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider font-medium">Voting Status</span>
                </div>
                {!votingLoading && isVotingActive ? (
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-lime)] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--color-lime)]"></span>
                    </div>
                    <span className="text-2xl font-bold text-[var(--color-lime)]">Active Now</span>
                  </div>
                ) : (
                  <span className="text-2xl font-bold text-[var(--color-text-tertiary)]">Not Live</span>
                )}
              </div>

              {/* Network Info */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-wider text-[var(--color-text-tertiary)] font-medium">
                  Network
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[var(--color-pink-bg)] border border-[var(--color-pink-border)] flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-[var(--color-pink)]" />
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--color-foreground)]">Paseo TestNet</div>
                    <div className="text-xs text-[var(--color-text-tertiary)]">Polkadot</div>
                  </div>
                </div>
              </div>

              {/* Top Projects */}
              {isVotingActive && topProjects.length > 0 ? (
                <div className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="text-xs uppercase tracking-wider text-[var(--color-text-tertiary)] font-medium">
                    Top Projects
                  </div>
                  <div className="space-y-3">
                    {topProjects.map((project, index) => {
                      const metadata = JSON.parse(project.metadata)
                      const votes = Number(project.votes)
                      const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0
                      const colors = ['gradient-primary', 'bg-[var(--color-cyan)]', 'bg-[var(--color-lime)]']

                      return (
                        <div key={Number(project.id)} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[var(--color-text-secondary)] truncate max-w-[200px]">
                              {metadata.name || `Project ${Number(project.id)}`}
                            </span>
                            <span className="font-semibold text-[var(--color-foreground)]">{votes}</span>
                          </div>
                          <div className="h-2 bg-[var(--color-surface-sunken)] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${colors[index]} transition-all duration-500`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : !isVotingActive ? (
                <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="text-center py-8 space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-[var(--color-surface-sunken)] flex items-center justify-center">
                      <Pause className="h-6 w-6 text-[var(--color-text-tertiary)]" />
                    </div>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      Voting isn&apos;t live
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Floating geometric shapes */}
            <div className="absolute -top-8 -right-8 w-32 h-32 border-2 border-[var(--color-pink)] opacity-30 dark:opacity-20 rounded-2xl rotate-12 animate-float" style={{ animationDelay: '1s' }} />
            <div className="absolute -bottom-12 -left-12 w-24 h-24 border-2 border-[var(--color-cyan)] opacity-40 dark:opacity-20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/2 -right-4 w-16 h-16 bg-[var(--color-lime)] opacity-20 dark:opacity-10 blur-2xl rounded-full animate-float" style={{ animationDelay: '0.5s' }} />
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="container mx-auto px-6 md:px-8 pb-24">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="space-y-2">
            <h2 className="text-h2 text-[var(--color-foreground)]">
              All Projects
            </h2>
            <div className="h-1 w-16 bg-[var(--color-pink)] rounded-full" />
          </div>
        </div>

        {/* Projects Grid */}
        <ProjectList />
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-6 md:px-8 pb-32">
        <div className="max-w-4xl mx-auto">
          <div className="glass-strong rounded-2xl p-8 md:p-12 space-y-8">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-primary" />
              <h2 className="text-h2 text-[var(--color-foreground)]">
                How It Works
              </h2>
              <div className="h-px flex-1 bg-gradient-primary" />
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-pink-bg)] border border-[var(--color-pink-border)] flex items-center justify-center">
                  <span className="text-2xl font-bold text-[var(--color-pink)]">1</span>
                </div>
                <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                  Connect Wallet
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Link your Web3 wallet to participate in the voting process
                </p>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-lime-bg)] border border-[var(--color-lime-border)] flex items-center justify-center">
                  <span className="text-2xl font-bold text-[var(--color-lime)]">2</span>
                </div>
                <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                  Browse & Vote
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Explore projects and cast your vote for your favorites
                </p>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-cyan-bg)] border border-[var(--color-cyan-border)] flex items-center justify-center">
                  <span className="text-2xl font-bold text-[var(--color-cyan)]">3</span>
                </div>
                <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                  Change Anytime
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Remove your vote and vote for a different project
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
