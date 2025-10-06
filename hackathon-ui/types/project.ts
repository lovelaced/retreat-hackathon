export interface ProjectMetadata {
  name: string;
  description: string;
  teamMembers: string[];
  category: string;
  githubUrl?: string;
  demoUrl?: string;
}

export interface Project {
  id: number;
  metadata: ProjectMetadata;
  votes: number;
}

export interface ProjectWithVoteStatus extends Project {
  hasVoted: boolean;
}
