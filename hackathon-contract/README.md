# Hackathon Voting Contract

A PolkaVM smart contract for hackathon project voting on Polkadot Paseo TestNet.

## Features

- **Owner Controls**: Add/remove organizers
- **Organizer Controls**: Add/remove/update projects, start/stop voting rounds
- **Public Voting**: Any wallet can vote (one vote per project)
- **Vote Management**: Voters can change their vote
- **Real-time Tracking**: View all projects with vote counts

## Prerequisites

- Rust nightly (nightly-2024-11-19)
- `polkatool` (PolkaVM toolchain)
- Node.js (for deployment)
- PAS testnet tokens (for deployment)

## Build

```bash
# Install dependencies
npm install

# Build the contract
npm run build
# or
./build.sh
```

This generates `hackathon-voting.polkavm`.

## Deploy

1. Create `.env` file:
```bash
PRIVATE_KEY=your_private_key_here
```

2. Deploy to Paseo TestNet:
```bash
npm run deploy:paseo
```

3. Save the contract address from `hackathon_deployment_paseo.json`

## Contract Functions

### Owner Functions
- `addOrganizer(address)` - Add an organizer
- `removeOrganizer(address)` - Remove an organizer
- `clearVotes(uint256 projectId)` - Emergency vote reset

### Organizer Functions
- `addProject(string metadata)` - Add a project (returns projectId)
- `removeProject(uint256 projectId)` - Soft delete a project
- `updateProject(uint256 projectId, string metadata)` - Update project info
- `startVoting()` - Enable voting
- `stopVoting()` - Disable voting

### Public Functions
- `vote(uint256 projectId)` - Vote for a project
- `unvote(uint256 projectId)` - Remove your vote
- `getVotes(uint256 projectId)` - Get vote count
- `hasVoted(address voter, uint256 projectId)` - Check if voted
- `isVotingActive()` - Check voting status
- `isOrganizer(address)` - Check organizer status
- `getAllOrganizers()` - Get all organizers
- `getProject(uint256 projectId)` - Get project metadata
- `getProjectCount()` - Get total projects
- `getAllProjectsWithVotes()` - Get all active projects with votes

## Project Metadata Format

Projects should use JSON metadata:

```json
{
  "name": "My Awesome Project",
  "description": "A revolutionary dApp that...",
  "teamMembers": ["Alice", "Bob"],
  "category": "DeFi",
  "githubUrl": "https://github.com/...",
  "demoUrl": "https://demo.example.com"
}
```

## Storage Layout

- Owner: Single owner address
- Organizers: List of organizer addresses
- Projects: Project metadata (JSON strings)
- Votes: Vote counts per project
- Vote Tracking: Hash-based tracking (voter + projectId)
- Voting Status: Active/inactive flag
- Timestamps: Round start/end times

## Testing

After deployment:

1. Add organizers (owner only)
2. Add test projects (organizers)
3. Start voting (organizers)
4. Test voting/unvoting (any wallet)
5. Check vote counts
6. Stop voting (organizers)

## Network Info

- Network: Polkadot Paseo TestNet
- Chain ID: 420420422
- RPC: https://testnet-passet-hub-eth-rpc.polkadot.io
- Explorer: https://blockscout-passet-hub.parity-testnet.parity.io
- Faucet: Ask in Polkadot Discord
