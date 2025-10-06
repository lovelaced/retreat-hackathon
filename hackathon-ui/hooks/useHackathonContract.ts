import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract-config';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export function useHackathonContract() {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  // Read functions
  const useIsOrganizer = (organizerAddress?: `0x${string}`) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'isOrganizer',
      args: organizerAddress ? [organizerAddress] : undefined,
      query: {
        enabled: !!organizerAddress,
      },
    });
  };

  const useIsOwner = () => {
    const ownerAddress = process.env.NEXT_PUBLIC_OWNER_ADDRESS as `0x${string}`;
    return address?.toLowerCase() === ownerAddress?.toLowerCase();
  };

  const useGetAllOrganizers = () => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getAllOrganizers',
    });
  };

  const useGetProject = (projectId?: number) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getProject',
      args: projectId !== undefined ? [BigInt(projectId)] : undefined,
      query: {
        enabled: projectId !== undefined,
      },
    });
  };

  const useGetProjectCount = () => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getProjectCount',
    });
  };

  const useGetAllProjects = () => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getAllProjectsWithVotes',
      query: {
        refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
      },
    });
  };

  const useIsVotingActive = () => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'isVotingActive',
      query: {
        refetchInterval: 10000, // Check every 10 seconds
      },
    });
  };

  const useGetVotes = (projectId?: number) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getVotes',
      args: projectId !== undefined ? [BigInt(projectId)] : undefined,
      query: {
        enabled: projectId !== undefined,
        refetchInterval: 5000,
      },
    });
  };

  const useHasVoted = (voter?: `0x${string}`, projectId?: number) => {
    return useReadContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'hasVoted',
      args: voter && projectId !== undefined ? [voter, BigInt(projectId)] : undefined,
      query: {
        enabled: !!voter && projectId !== undefined,
        refetchInterval: 3000, // Check every 3 seconds for faster updates
      },
    });
  };

  // Write functions with optimistic updates
  const addOrganizer = async (organizerAddress: `0x${string}`) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'addOrganizer',
        args: [organizerAddress],
      });

      toast.success('Adding organizer...', { id: hash });

      // Invalidate queries after transaction
      queryClient.invalidateQueries({ queryKey: ['getAllOrganizers'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to add organizer');
      throw error;
    }
  };

  const removeOrganizer = async (organizerAddress: `0x${string}`) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'removeOrganizer',
        args: [organizerAddress],
      });

      toast.success('Removing organizer...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['getAllOrganizers'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to remove organizer');
      throw error;
    }
  };

  const addProject = async (metadata: string) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'addProject',
        args: [metadata],
      });

      toast.success('Adding project...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });
      queryClient.invalidateQueries({ queryKey: ['getProjectCount'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to add project');
      throw error;
    }
  };

  const removeProject = async (projectId: number) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'removeProject',
        args: [BigInt(projectId)],
      });

      toast.success('Removing project...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to remove project');
      throw error;
    }
  };

  const updateProject = async (projectId: number, metadata: string) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'updateProject',
        args: [BigInt(projectId), metadata],
      });

      toast.success('Updating project...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update project');
      throw error;
    }
  };

  const startVoting = async () => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'startVoting',
      });

      toast.success('Starting voting round...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['isVotingActive'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to start voting');
      throw error;
    }
  };

  const stopVoting = async () => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'stopVoting',
      });

      toast.success('Stopping voting round...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['isVotingActive'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to stop voting');
      throw error;
    }
  };

  const vote = async (projectId: number) => {
    if (!address) {
      toast.error('Please connect your wallet to vote');
      return;
    }

    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'vote',
        args: [BigInt(projectId)],
      });

      toast.success('Vote submitted!', { id: hash });

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });
      queryClient.invalidateQueries({ queryKey: ['getVotes'] });
      queryClient.invalidateQueries({ queryKey: ['hasVoted'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to vote');
      throw error;
    }
  };

  const unvote = async (projectId: number) => {
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'unvote',
        args: [BigInt(projectId)],
      });

      toast.success('Vote removed', { id: hash });

      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });
      queryClient.invalidateQueries({ queryKey: ['getVotes'] });
      queryClient.invalidateQueries({ queryKey: ['hasVoted'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to unvote');
      throw error;
    }
  };

  const clearVotes = async (projectId: number) => {
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'clearVotes',
        args: [BigInt(projectId)],
      });

      toast.success('Clearing votes...', { id: hash });
      queryClient.invalidateQueries({ queryKey: ['getAllProjectsWithVotes'] });
      queryClient.invalidateQueries({ queryKey: ['getVotes'] });

      return hash;
    } catch (error: any) {
      toast.error(error?.message || 'Failed to clear votes');
      throw error;
    }
  };

  return {
    // Read hooks
    useIsOrganizer,
    useIsOwner,
    useGetAllOrganizers,
    useGetProject,
    useGetProjectCount,
    useGetAllProjects,
    useIsVotingActive,
    useGetVotes,
    useHasVoted,

    // Write functions
    addOrganizer,
    removeOrganizer,
    addProject,
    removeProject,
    updateProject,
    startVoting,
    stopVoting,
    vote,
    unvote,
    clearVotes,
  };
}
