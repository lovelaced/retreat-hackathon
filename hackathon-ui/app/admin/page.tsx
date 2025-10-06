'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useHackathonContract } from '@/hooks/useHackathonContract'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, UserPlus, UserMinus, Shield, AlertTriangle } from 'lucide-react'
import { isAddress } from 'viem'
import { toast } from 'sonner'

export default function AdminPage() {
  const { isConnected } = useAccount()
  const {
    useIsOwner,
    useGetAllOrganizers,
    useGetAllProjects,
    addOrganizer,
    removeOrganizer,
    clearVotes,
  } = useHackathonContract()

  const isOwner = useIsOwner()
  const { data: organizers, isLoading: organizersLoading } = useGetAllOrganizers()
  const { data: projects } = useGetAllProjects()

  const [newOrganizerAddress, setNewOrganizerAddress] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [removingAddress, setRemovingAddress] = useState<string | null>(null)
  const [clearingProjectId, setClearingProjectId] = useState<number | null>(null)

  if (!isConnected) {
    return (
      <div className="container mx-auto px-6 md:px-8 py-24">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--color-pink-bg)] border-2 border-[var(--color-pink-border)] flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-[var(--color-pink)]" />
          </div>
          <h2 className="text-h2 text-[var(--color-foreground)]">Connect Wallet</h2>
          <p className="text-[var(--color-text-secondary)]">
            Please connect your wallet to access the admin panel
          </p>
        </div>
      </div>
    )
  }

  if (!isOwner) {
    return (
      <div className="container mx-auto px-6 md:px-8 py-24">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--color-destructive)]/10 border-2 border-[var(--color-destructive)]/30 flex items-center justify-center">
            <Shield className="h-8 w-8 text-[var(--color-destructive)]" />
          </div>
          <h2 className="text-h2 text-[var(--color-foreground)]">Admin Access Required</h2>
          <p className="text-[var(--color-text-secondary)]">
            Only the contract owner can access this page
          </p>
        </div>
      </div>
    )
  }

  const totalOrganizers = organizers?.length || 0
  const totalProjects = projects?.length || 0
  const totalVotes = projects?.reduce((sum, p) => sum + Number(p.votes), 0) || 0

  const handleAddOrganizer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isAddress(newOrganizerAddress)) {
      toast.error('Invalid Ethereum address')
      return
    }

    setIsAdding(true)
    try {
      await addOrganizer(newOrganizerAddress as `0x${string}`)
      toast.success('Organizer added successfully')
      setNewOrganizerAddress('')
    } catch {
      toast.error('Failed to add organizer')
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemoveOrganizer = async (organizerAddress: string) => {
    if (!confirm('Remove this organizer?')) return

    setRemovingAddress(organizerAddress)
    try {
      await removeOrganizer(organizerAddress as `0x${string}`)
      toast.success('Organizer removed')
    } catch {
      toast.error('Failed to remove organizer')
    } finally {
      setRemovingAddress(null)
    }
  }

  const handleClearVotes = async (projectId: number, projectName: string) => {
    if (!confirm(`Clear all votes for "${projectName}"? This cannot be undone.`)) return

    setClearingProjectId(projectId)
    try {
      await clearVotes(projectId)
      toast.success('Votes cleared')
    } catch {
      toast.error('Failed to clear votes')
    } finally {
      setClearingProjectId(null)
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 gradient-mesh opacity-20" />

      <div className="container mx-auto px-6 md:px-8 py-12 md:py-16 space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-px w-12 bg-[var(--color-pink)]" />
            <span className="text-sm uppercase tracking-widest text-[var(--color-text-tertiary)] font-medium">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Shield className="h-12 w-12 text-[var(--color-pink)]" />
            <div>
              <h1 className="text-h1 text-[var(--color-foreground)]">
                System Administration
              </h1>
              <div className="h-1 w-32 bg-[var(--color-pink)] rounded-full mt-2" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)]">
                Organizers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-[var(--color-foreground)]">
                {totalOrganizers}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)]">
                Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-[var(--color-foreground)]">
                {totalProjects}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-[var(--color-text-tertiary)]">
                Total Votes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-[var(--color-foreground)]">
                {totalVotes}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Organizer Management */}
          <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
            <CardHeader>
              <CardTitle className="text-xl text-[var(--color-foreground)] flex items-center gap-3">
                <UserPlus className="h-6 w-6 text-[var(--color-cyan)]" />
                Manage Organizers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleAddOrganizer} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="organizer-address" className="text-[var(--color-foreground)]">
                    Add Organizer Address
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="organizer-address"
                      value={newOrganizerAddress}
                      onChange={(e) => setNewOrganizerAddress(e.target.value)}
                      placeholder="0x..."
                      className="font-mono"
                    />
                    <button
                      type="submit"
                      disabled={isAdding || !newOrganizerAddress || !isAddress(newOrganizerAddress)}
                      className="btn-premium disabled:opacity-50 whitespace-nowrap"
                    >
                      {isAdding ? '...' : <UserPlus className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </form>

              <div className="space-y-3">
                <Label className="text-[var(--color-text-secondary)]">Current Organizers</Label>
                {organizersLoading ? (
                  [...Array(2)].map((_, i) => <Skeleton key={i} className="h-16" />)
                ) : organizers && organizers.length > 0 ? (
                  organizers.map((org) => (
                    <div
                      key={org}
                      className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
                    >
                      <code className="text-sm font-mono text-[var(--color-foreground)] truncate">
                        {org}
                      </code>
                      <Button
                        onClick={() => handleRemoveOrganizer(org)}
                        disabled={removingAddress === org}
                        variant="outline"
                        size="sm"
                        className="ml-2"
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[var(--color-text-tertiary)]">No organizers yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Emergency Controls */}
          <Card className="bg-[var(--color-surface)] border-[var(--color-destructive)]/50">
            <CardHeader>
              <CardTitle className="text-xl text-[var(--color-foreground)] flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-[var(--color-destructive)]" />
                Emergency Controls
              </CardTitle>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Use with caution - actions cannot be undone
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Label className="text-[var(--color-foreground)]">Clear Project Votes</Label>
                {projects && projects.length > 0 ? (
                  projects.map((project) => {
                    const projectId = Number(project.id)
                    const metadata = JSON.parse(project.metadata)
                    const votes = Number(project.votes)
                    const isClearing = clearingProjectId === projectId

                    return (
                      <div
                        key={projectId}
                        className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-surface-elevated)] border border-[var(--color-border)]"
                      >
                        <div>
                          <div className="font-medium text-[var(--color-foreground)]">
                            {metadata.name}
                          </div>
                          <div className="text-sm text-[var(--color-text-tertiary)]">
                            {votes} votes
                          </div>
                        </div>
                        <Button
                          onClick={() => handleClearVotes(projectId, metadata.name)}
                          disabled={isClearing || votes === 0}
                          variant="outline"
                          size="sm"
                          className="border-[var(--color-destructive)] text-[var(--color-destructive)] hover:bg-[var(--color-destructive)]/10"
                        >
                          {isClearing ? '...' : 'Clear'}
                        </Button>
                      </div>
                    )
                  })
                ) : (
                  <p className="text-sm text-[var(--color-text-tertiary)]">No projects</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contract Info */}
        <Card className="bg-[var(--color-surface)] border-[var(--color-border)]">
          <CardHeader>
            <CardTitle className="text-xl text-[var(--color-foreground)]">
              Contract Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[var(--color-text-tertiary)]">Contract Address</Label>
              <code className="block text-sm font-mono text-[var(--color-cyan)] bg-[var(--color-surface-elevated)] p-3 rounded-lg border border-[var(--color-border)] break-all">
                {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}
              </code>
            </div>
            <div className="space-y-2">
              <Label className="text-[var(--color-text-tertiary)]">Owner Address</Label>
              <code className="block text-sm font-mono text-[var(--color-pink)] bg-[var(--color-surface-elevated)] p-3 rounded-lg border border-[var(--color-border)] break-all">
                {process.env.NEXT_PUBLIC_OWNER_ADDRESS}
              </code>
            </div>
            <div className="space-y-2">
              <Label className="text-[var(--color-text-tertiary)]">Network</Label>
              <Badge className="bg-[var(--color-lime-bg)] border border-[var(--color-lime-border)] text-[var(--color-lime)]">
                {process.env.NEXT_PUBLIC_NETWORK?.toUpperCase()} TestNet
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
