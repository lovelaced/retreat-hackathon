'use client'

import { useState } from 'react'
import { useHackathonContract } from '@/hooks/useHackathonContract'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus } from 'lucide-react'

interface ProjectFormData {
  name: string
  description: string
  teamName: string
  demoUrl: string
  repoUrl: string
}

export function AddProjectDialog() {
  const { addProject } = useHackathonContract()
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    teamName: '',
    demoUrl: '',
    repoUrl: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const metadata = JSON.stringify({
        name: formData.name,
        description: formData.description,
        teamName: formData.teamName || undefined,
        demoUrl: formData.demoUrl || undefined,
        repoUrl: formData.repoUrl || undefined,
      })

      await addProject(metadata)

      // Reset form and close dialog
      setFormData({
        name: '',
        description: '',
        teamName: '',
        demoUrl: '',
        repoUrl: '',
      })
      setOpen(false)
    } catch (error) {
      console.error('Failed to add project:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-neon-pink hover:bg-neon-pink/90 text-white">
          <Plus className="mr-2 h-4 w-4" />
          Add Project
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background-elevated border-gray-500 text-foreground sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-neon-lime">Add New Project</DialogTitle>
            <DialogDescription className="text-gray-300">
              Create a new hackathon project entry. Fill in the required fields below.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-gray-200">
                Project Name <span className="text-error">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="My Awesome Project"
                required
                className="bg-background border-gray-500 text-foreground"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description" className="text-gray-200">
                Description <span className="text-error">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your project..."
                required
                rows={4}
                className="bg-background border-gray-500 text-foreground resize-none"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="teamName" className="text-gray-200">
                Team Name
              </Label>
              <Input
                id="teamName"
                value={formData.teamName}
                onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                placeholder="Team Awesome"
                className="bg-background border-gray-500 text-foreground"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="demoUrl" className="text-gray-200">
                Demo URL
              </Label>
              <Input
                id="demoUrl"
                type="url"
                value={formData.demoUrl}
                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                placeholder="https://demo.example.com"
                className="bg-background border-gray-500 text-foreground"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="repoUrl" className="text-gray-200">
                Repository URL
              </Label>
              <Input
                id="repoUrl"
                type="url"
                value={formData.repoUrl}
                onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
                placeholder="https://github.com/username/repo"
                className="bg-background border-gray-500 text-foreground"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
              className="border-gray-500"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !formData.name || !formData.description}
              className="bg-neon-pink hover:bg-neon-pink/90 text-white"
            >
              {isSubmitting ? 'Adding...' : 'Add Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
