import { connectorsForWallets } from '@rainbow-me/rainbowkit'
import {
  novaWallet,
  talismanWallet,
  metaMaskWallet
} from '@rainbow-me/rainbowkit/wallets'
import { createConfig, http } from 'wagmi'
import { paseoTestnet } from './chains'

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID

if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not defined in environment variables')
}

/**
 * Custom Wallet List with Polkadot-native wallets pinned
 */
const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recommended',
      wallets: [novaWallet, talismanWallet, metaMaskWallet],
    },
  ],
  {
    appName: 'Hackathon Voting App',
    projectId,
  }
)

/**
 * Wagmi Configuration
 * Configured for Paseo TestNet with recommended Polkadot wallets
 */
export const config = createConfig({
  connectors,
  chains: [paseoTestnet],
  transports: {
    [paseoTestnet.id]: http(),
  },
  ssr: true,
})
