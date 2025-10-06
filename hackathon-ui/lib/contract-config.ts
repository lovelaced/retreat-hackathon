/**
 * Hackathon Voting Contract Configuration
 * Contract deployed on Paseo TestNet
 */

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`

if (!CONTRACT_ADDRESS) {
  throw new Error('NEXT_PUBLIC_CONTRACT_ADDRESS is not defined in environment variables')
}

/**
 * Hackathon Voting Contract ABI
 *
 * Features:
 * - Organizer management (add/remove/check)
 * - Project management (add/update/remove/query)
 * - Voting controls (start/stop voting)
 * - Vote management (vote/unvote/check/clear)
 */
export const CONTRACT_ABI = [
  // Organizer Management
  {
    type: 'function',
    name: 'addOrganizer',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'organizer', type: 'address' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'removeOrganizer',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'organizer', type: 'address' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'isOrganizer',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'getAllOrganizers',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address[]' }],
  },

  // Project Management
  {
    type: 'function',
    name: 'addProject',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'metadata', type: 'string' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'removeProject',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'updateProject',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'projectId', type: 'uint256' },
      { name: 'metadata', type: 'string' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'getProject',
    stateMutability: 'view',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    type: 'function',
    name: 'getProjectCount',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getAllProjectsWithVotes',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'id', type: 'uint256' },
          { name: 'metadata', type: 'string' },
          { name: 'votes', type: 'uint256' },
        ],
      },
    ],
  },

  // Voting Controls
  {
    type: 'function',
    name: 'startVoting',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    type: 'function',
    name: 'stopVoting',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    type: 'function',
    name: 'isVotingActive',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
  },

  // Vote Management
  {
    type: 'function',
    name: 'vote',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'unvote',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'getVotes',
    stateMutability: 'view',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'hasVoted',
    stateMutability: 'view',
    inputs: [
      { name: 'voter', type: 'address' },
      { name: 'projectId', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'clearVotes',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'projectId', type: 'uint256' }],
    outputs: [],
  },
] as const
