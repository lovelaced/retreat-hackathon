'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpDown, Filter, Search, BarChart3 } from 'lucide-react';
import { ProjectCard } from './ProjectCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useHackathonContract } from '@/hooks/useHackathonContract';
import { ParsedProject, parseProjectMetadata } from '@/lib/types';
import { cn } from '@/lib/utils';

type SortOption = 'votes-desc' | 'votes-asc' | 'name-asc' | 'name-desc' | 'newest' | 'oldest';

interface ProjectListProps {
  className?: string;
}

export function ProjectList({ className }: ProjectListProps) {
  const { useGetAllProjects } = useHackathonContract();
  const { data: projects, isLoading, error } = useGetAllProjects();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('votes-desc');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  // Parse projects with metadata
  const parsedProjects = useMemo(() => {
    if (!projects) return [];

    return (projects as Array<{ id: bigint; metadata: string; votes: bigint }>).map((project) => ({
      ...project,
      parsedMetadata: parseProjectMetadata(project.metadata),
    })) as ParsedProject[];
  }, [projects]);

  // Extract unique categories
  const categories = useMemo(() => {
    const categorySet = new Set<string>();
    parsedProjects.forEach((project) => {
      const category = project.parsedMetadata?.category;
      if (category) categorySet.add(category);
    });
    return Array.from(categorySet).sort();
  }, [parsedProjects]);

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = [...parsedProjects];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((project) => {
        const metadata = project.parsedMetadata;
        return (
          metadata?.name?.toLowerCase().includes(query) ||
          metadata?.description?.toLowerCase().includes(query) ||
          metadata?.teamMembers?.some((member) => member.toLowerCase().includes(query)) ||
          metadata?.category?.toLowerCase().includes(query)
        );
      });
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(
        (project) => project.parsedMetadata?.category === categoryFilter
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'votes-desc':
          return Number(b.votes) - Number(a.votes);
        case 'votes-asc':
          return Number(a.votes) - Number(b.votes);
        case 'name-asc':
          return (a.parsedMetadata?.name || '').localeCompare(b.parsedMetadata?.name || '');
        case 'name-desc':
          return (b.parsedMetadata?.name || '').localeCompare(a.parsedMetadata?.name || '');
        case 'newest':
          return Number(b.id) - Number(a.id);
        case 'oldest':
          return Number(a.id) - Number(b.id);
        default:
          return 0;
      }
    });

    return filtered;
  }, [parsedProjects, searchQuery, categoryFilter, sortOption]);

  const getSortLabel = (option: SortOption): string => {
    const labels: Record<SortOption, string> = {
      'votes-desc': 'Most Votes',
      'votes-asc': 'Least Votes',
      'name-asc': 'Name A-Z',
      'name-desc': 'Name Z-A',
      'newest': 'Newest First',
      'oldest': 'Oldest First',
    };
    return labels[option];
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-[140px]" />
          <Skeleton className="h-10 w-[140px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonProjectCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    console.error('Failed to load projects:', error);
    return (
      <div className={cn("flex flex-col items-center justify-center py-12", className)}>
        <div className="text-center space-y-4 max-w-md">
          <div className="text-[var(--color-error)] text-5xl">⚠️</div>
          <h3 className="text-xl font-bold text-[var(--color-foreground)]">
            Failed to Load Projects
          </h3>
          <p className="text-[var(--color-gray-200)]">
            {error instanceof Error ? error.message : 'There was an error loading the projects. Please try again later.'}
          </p>
          <p className="text-xs text-[var(--color-gray-300)] mt-2">
            Contract: {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS?.slice(0, 10)}...
          </p>
        </div>
      </div>
    );
  }

  // Empty state
  if (!parsedProjects.length) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-16", className)}>
        <div className="text-center space-y-6 max-w-md">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-[var(--color-surface-sunken)] flex items-center justify-center">
            <BarChart3 className="h-10 w-10 text-[var(--color-text-tertiary)]" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-[var(--color-foreground)]">No Projects Yet</h3>
            <p className="text-[var(--color-text-secondary)]">
              Projects will appear here once they are submitted
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-8", className)}>
      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-gray-300)]" />
          <Input
            type="search"
            placeholder="Search projects, teams, or categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              "pl-10 bg-[var(--color-background-elevated)] border-[var(--color-gray-400)]",
              "focus:border-[var(--color-neon-cyan)]"
            )}
            aria-label="Search projects"
          />
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "min-w-[140px] justify-between",
                  "bg-[var(--color-background-elevated)] border-[var(--color-gray-400)]",
                  categoryFilter && "border-[var(--color-neon-lime)] text-[var(--color-neon-lime)]"
                )}
              >
                <span className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  {categoryFilter || 'Category'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setCategoryFilter(null)}>
                All Categories
              </DropdownMenuItem>
              {categories.map((category) => (
                <DropdownMenuItem
                  key={category}
                  onClick={() => setCategoryFilter(category)}
                >
                  {category}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "min-w-[140px] justify-between",
                "bg-[var(--color-background-elevated)] border-[var(--color-gray-400)]"
              )}
            >
              <span className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4" />
                {getSortLabel(sortOption)}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuLabel>Sort By</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSortOption('votes-desc')}>
              Most Votes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortOption('votes-asc')}>
              Least Votes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortOption('name-asc')}>
              Name A-Z
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortOption('name-desc')}>
              Name Z-A
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortOption('newest')}>
              Newest First
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortOption('oldest')}>
              Oldest First
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Results count */}
      <div className="text-sm text-[var(--color-gray-200)]">
        Showing {filteredAndSortedProjects.length} of {parsedProjects.length} projects
        {categoryFilter && (
          <Button
            variant="link"
            size="sm"
            onClick={() => setCategoryFilter(null)}
            className="ml-2 text-[var(--color-neon-cyan)] h-auto p-0"
          >
            Clear filter
          </Button>
        )}
      </div>

      {/* Projects Grid */}
      {filteredAndSortedProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedProjects.map((project, index) => (
              <motion.div
                key={project.id.toString()}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-center space-y-4 max-w-md">
            <div className="text-5xl">🔍</div>
            <h3 className="text-xl font-bold text-[var(--color-foreground)]">
              No Projects Found
            </h3>
            <p className="text-[var(--color-gray-200)]">
              Try adjusting your search or filters to find what you&apos;re looking for.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function SkeletonProjectCard() {
  return (
    <div className="rounded-lg border border-[var(--color-gray-500)] bg-[var(--color-card)] p-6 space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
      </div>
      <Skeleton className="h-20" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-16" />
        </div>
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );
}
