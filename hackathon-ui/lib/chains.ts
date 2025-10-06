import { Chain } from 'viem'

/**
 * Paseo TestNet Chain Configuration
 * A Polkadot AssetHub testnet with EVM compatibility
 */
export const paseoTestnet = {
  id: 420420422,
  name: 'Paseo TestNet',
  nativeCurrency: {
    name: 'PAS',
    symbol: 'PAS',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://testnet-passet-hub-eth-rpc.polkadot.io'],
    },
    public: {
      http: ['https://testnet-passet-hub-eth-rpc.polkadot.io'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Paseo Explorer',
      url: 'https://paseo.subscan.io',
    },
  },
  testnet: true,
} as const satisfies Chain
