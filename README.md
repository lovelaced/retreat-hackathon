# Hackathon Voting System

A complete Web3 voting system for hackathon projects built on Polkadot Paseo TestNet.

## 🎯 Features

- **Organizer Management**: Contract owner can add/remove organizers
- **Project Management**: Organizers can add, edit, and remove projects
- **Voting Rounds**: Organizers control when voting is active
- **Public Voting**: Anyone can vote (one vote per project per wallet)
- **Real-time Updates**: Live vote counts with 5-second polling
- **Optimistic UI**: Instant feedback with blockchain confirmation
- **Mobile-First Design**: Responsive, touch-friendly interface
- **Accessibility**: WCAG 2.2 AA compliant

## 📁 Project Structure

```
├── hackathon-contract/          # Rust PolkaVM smart contract
│   ├── src/lib.rs              # Main contract code
│   ├── build.sh                # Build script
│   ├── deploy_paseo.ts         # Deployment script
│   └── package.json            # Node dependencies
│
└── hackathon-ui/               # Next.js frontend
    ├── app/                    # Pages (/, /organizer, /admin)
    ├── components/             # React components
    │   ├── ui/                 # shadcn/ui base components
    │   ├── features/           # Feature components
    │   └── layouts/            # Layout components
    ├── hooks/                  # Custom React hooks
    ├── lib/                    # Configuration and utilities
    └── types/                  # TypeScript types
```

## 🚀 Quick Start

### Prerequisites

- **Contract**: Rust nightly-2024-11-19, polkatool, Node.js
- **UI**: Node.js 18+, npm
- **Deployment**: PAS testnet tokens, WalletConnect Project ID

### Contract Deployment

```bash
cd hackathon-contract

# Install dependencies
npm install

# Build contract
npm run build

# Create .env file
echo "PRIVATE_KEY=your_private_key" > .env

# Deploy to Paseo TestNet
npm run deploy:paseo
```

### UI Development

```bash
cd hackathon-ui

# Install dependencies
npm install

# Create .env.local with contract address
cat > .env.local << EOF
NEXT_PUBLIC_CONTRACT_ADDRESS=0xE8906EF095FeFfA9b43b81Dd14B08b4da929B1C0
NEXT_PUBLIC_OWNER_ADDRESS=0x953701ef658cf531DAD9E23E5eF32dDA6D6A4467
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_NETWORK=paseo
NEXT_PUBLIC_CHAIN_ID=420420422
NEXT_PUBLIC_RPC_URL=https://testnet-passet-hub-eth-rpc.polkadot.io
EOF

# Run development server
npm run dev
```

Open http://localhost:3000

## 🎨 Design System

**Colors (Mixocracy Theme)**
- Background: `#0A0A0F` (dark)
- Neon Pink: `#FF2670` (primary accent)
- Neon Lime: `#E4FF07` (secondary accent)
- Neon Cyan: `#07FFFF` (tertiary accent)

**Tech Stack**
- Next.js 15 + React 19 + TypeScript
- shadcn/ui + Radix + Tailwind CSS v4
- RainbowKit v2 + Wagmi + Viem
- Framer Motion (animations)
- Sonner (toast notifications)

## 📖 User Guide

### For Voters

1. Visit the homepage
2. Connect your wallet (MetaMask, WalletConnect, etc.)
3. Browse projects
4. Click "Vote" on your favorite project
5. Confirm transaction in wallet
6. See confetti celebration!
7. Change vote anytime by clicking "Unvote" then voting for another

### For Organizers

1. Connect wallet (must be added as organizer by owner)
2. Navigate to `/organizer`
3. Click "Add Project"
4. Fill in project details:
   - Name, description, team members
   - Category, GitHub URL, demo URL
5. Submit to blockchain
6. Use "Start Voting" to enable voting
7. Monitor real-time votes
8. Use "Stop Voting" to end the round

### For Owner

1. Connect wallet (must be deployment owner)
2. Navigate to `/admin`
3. Add organizer addresses
4. Remove organizers if needed
5. View system stats
6. Emergency controls (clear votes if needed)

## 🔧 Contract Functions

### Owner Functions
- `addOrganizer(address)` - Add an organizer
- `removeOrganizer(address)` - Remove an organizer
- `clearVotes(uint256)` - Emergency vote reset

### Organizer Functions
- `addProject(string metadata)` - Add a project (returns projectId)
- `removeProject(uint256)` - Soft delete a project
- `updateProject(uint256, string)` - Update project metadata
- `startVoting()` - Enable voting
- `stopVoting()` - Disable voting

### Public Functions
- `vote(uint256)` - Vote for a project
- `unvote(uint256)` - Remove your vote
- `getVotes(uint256)` - Get vote count
- `hasVoted(address, uint256)` - Check if voted
- `isVotingActive()` - Check voting status
- `getAllProjectsWithVotes()` - Get all projects with votes

## 🗂️ Project Metadata Format

Projects use JSON metadata stored on-chain:

```json
{
  "name": "My Awesome Project",
  "description": "A revolutionary dApp that solves X problem...",
  "teamMembers": ["Alice", "Bob", "Charlie"],
  "category": "DeFi",
  "githubUrl": "https://github.com/team/project",
  "demoUrl": "https://demo.example.com"
}
```

## 🌐 Deployment Info

### Contract
- **Address**: `0xE8906EF095FeFfA9b43b81Dd14B08b4da929B1C0`
- **Network**: Paseo TestNet (Chain ID: 420420422)
- **Explorer**: [View on BlockScout](https://blockscout-passet-hub.parity-testnet.parity.io/address/0xE8906EF095FeFfA9b43b81Dd14B08b4da929B1C0)
- **Owner**: `0x953701ef658cf531DAD9E23E5eF32dDA6D6A4467`

### Network Details
- **RPC**: https://testnet-passet-hub-eth-rpc.polkadot.io
- **Currency**: PAS (testnet token)
- **Faucet**: Ask in Polkadot Discord

## 🔐 Security

- **Access Control**: 3-tier system (Owner → Organizers → Public)
- **Vote Tracking**: Hash-based to prevent double voting
- **Soft Delete**: Projects retain vote history when removed
- **No Upgrades**: Immutable contract (redeploy for changes)
- **Testnet Only**: Not for production use with real value

## 🛠️ Development

### Contract Development

```bash
cd hackathon-contract

# Build
cargo build --release --bin hackathon-voting

# Link to PolkaVM bytecode
polkatool link --strip --output hackathon-voting.polkavm \
    target/riscv64emac-unknown-none-polkavm/release/hackathon-voting
```

### UI Development

```bash
cd hackathon-ui

# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📝 License

MIT

## 🙏 Acknowledgments

- Built on Polkadot PolkaVM
- UI patterns inspired by Mixocracy
- Design system: shadcn/ui + Tailwind CSS
- Web3 integration: RainbowKit + Wagmi
