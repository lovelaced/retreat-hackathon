'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHackathonContract } from '@/hooks/useHackathonContract';
import { useAccount } from 'wagmi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VoteButtonProps {
  projectId: number;
  voteCount: number;
  className?: string;
  onVoteSuccess?: () => void;
}

export function VoteButton({ projectId, voteCount, className, onVoteSuccess }: VoteButtonProps) {
  const { address } = useAccount();
  const { vote, unvote, useHasVoted, useIsVotingActive } = useHackathonContract();
  const [isLoading, setIsLoading] = useState(false);

  const { data: hasVoted, isLoading: hasVotedLoading } = useHasVoted(address, projectId);
  const { data: isVotingActive, isLoading: votingActiveLoading } = useIsVotingActive();

  const isVoted = hasVoted || false;
  const isDisabled = !address || !isVotingActive || isLoading || hasVotedLoading || votingActiveLoading;

  const triggerConfetti = (element: HTMLElement | null) => {
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { x, y },
      colors: ['#FF2670', '#07FFFF', '#E4FF07'],
      ticks: 120,
      gravity: 1.5,
      scalar: 1,
    });
  };

  const handleVote = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!address) {
      toast.error('Please connect your wallet to vote');
      return;
    }

    if (!isVotingActive) {
      toast.error('Voting is not currently active');
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    try {
      setIsLoading(true);

      if (isVoted) {
        await unvote(projectId);
        toast.success('Vote removed');
      } else {
        await vote(projectId);
        toast.success('Vote recorded!');
        triggerConfetti(e.currentTarget);
      }

      onVoteSuccess?.();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process vote';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleVote}
      disabled={isDisabled}
      className={cn(
        "group relative overflow-hidden h-12 font-semibold transition-all duration-300",
        isVoted
          ? "bg-[var(--color-pink)] hover:bg-[var(--color-pink-hover)] text-white border-2 border-[var(--color-pink)] hover:shadow-[var(--shadow-pink)]"
          : "bg-transparent border-2 border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-pink)] hover:bg-[var(--color-pink-bg)]",
        isDisabled && "opacity-50 cursor-not-allowed",
        className
      )}
      aria-label={isVoted ? "Click to remove your vote" : "Vote for this project"}
      aria-pressed={isVoted}
      title={isVoted ? "Click to remove your vote" : undefined}
    >
      {/* Shimmer Effect */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
        }}
      />

      {/* Content */}
      <div className="relative flex items-center justify-center gap-2.5">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, rotate: 0 }}
              animate={{ opacity: 1, rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, rotate: { duration: 1, repeat: Infinity, ease: "linear" } }}
            >
              <Loader2 className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div
              key="heart"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Heart
                className={cn(
                  "h-5 w-5 transition-all duration-300",
                  isVoted && "fill-current"
                )}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <span className="font-semibold">
            {isVoted ? 'Unvote' : 'Vote'}
          </span>
          <span className="opacity-75">•</span>
          <motion.span
            key={voteCount}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="font-bold"
          >
            {voteCount}
          </motion.span>
        </div>
      </div>

      {/* Neon Glow on Hover (Dark Mode) */}
      {isVoted && (
        <div className="absolute inset-0 -z-10 blur-xl bg-[var(--color-pink)] opacity-0 group-hover:opacity-30 dark:group-hover:opacity-50 transition-opacity duration-500" />
      )}
    </Button>
  );
}
