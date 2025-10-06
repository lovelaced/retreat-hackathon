'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme, lightTheme } from '@rainbow-me/rainbowkit'
import { ThemeProvider, useTheme } from 'next-themes'
import { config } from './wagmi-config'
import { useState, useEffect } from 'react'

import '@rainbow-me/rainbowkit/styles.css'

/**
 * RainbowKit wrapper that adapts to theme
 */
function RainbowKitWithTheme({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const customDarkTheme = darkTheme({
    accentColor: '#FF2670',
    accentColorForeground: 'white',
    borderRadius: 'large',
    fontStack: 'system',
    overlayBlur: 'small',
  })

  customDarkTheme.colors.modalBackground = 'rgba(20, 20, 31, 0.8)'
  customDarkTheme.colors.modalBorder = 'rgba(255, 255, 255, 0.08)'
  customDarkTheme.colors.modalText = '#F5F5F7'
  customDarkTheme.colors.modalTextSecondary = '#B0B0BB'
  customDarkTheme.colors.modalTextDim = '#808090'
  customDarkTheme.colors.profileForeground = 'rgba(26, 26, 40, 0.8)'
  customDarkTheme.colors.profileAction = 'rgba(46, 46, 56, 0.8)'
  customDarkTheme.colors.profileActionHover = 'rgba(64, 64, 80, 0.8)'
  customDarkTheme.colors.menuItemBackground = 'rgba(255, 38, 112, 0.12)'
  customDarkTheme.colors.closeButton = '#B0B0BB'
  customDarkTheme.colors.closeButtonBackground = 'rgba(255, 255, 255, 0.05)'
  customDarkTheme.colors.connectButtonBackground = 'rgba(20, 20, 31, 0.8)'
  customDarkTheme.colors.connectButtonInnerBackground = 'rgba(26, 26, 40, 0.8)'
  customDarkTheme.colors.generalBorder = 'rgba(255, 255, 255, 0.08)'
  customDarkTheme.radii.modal = '24px'
  customDarkTheme.radii.modalMobile = '24px'
  customDarkTheme.radii.connectButton = '16px'
  customDarkTheme.blurs.modalOverlay = 'blur(16px)'

  const customLightTheme = lightTheme({
    accentColor: '#FF2670',
    accentColorForeground: 'white',
    borderRadius: 'large',
    fontStack: 'system',
    overlayBlur: 'small',
  })

  customLightTheme.colors.modalBackground = 'rgba(255, 255, 255, 0.95)'
  customLightTheme.colors.modalBorder = 'rgba(0, 0, 0, 0.08)'
  customLightTheme.colors.modalText = '#0A0A0A'
  customLightTheme.colors.modalTextSecondary = '#525252'
  customLightTheme.colors.modalTextDim = '#737373'
  customLightTheme.colors.profileForeground = 'rgba(245, 245, 245, 0.8)'
  customLightTheme.colors.profileAction = 'rgba(250, 250, 250, 0.8)'
  customLightTheme.colors.profileActionHover = 'rgba(245, 245, 245, 0.9)'
  customLightTheme.colors.menuItemBackground = 'rgba(255, 38, 112, 0.08)'
  customLightTheme.colors.closeButton = '#525252'
  customLightTheme.colors.closeButtonBackground = 'rgba(0, 0, 0, 0.05)'
  customLightTheme.colors.connectButtonBackground = 'rgba(255, 255, 255, 0.95)'
  customLightTheme.colors.connectButtonInnerBackground = 'rgba(250, 250, 250, 0.8)'
  customLightTheme.colors.generalBorder = 'rgba(0, 0, 0, 0.08)'
  customLightTheme.radii.modal = '24px'
  customLightTheme.radii.modalMobile = '24px'
  customLightTheme.radii.connectButton = '16px'
  customLightTheme.blurs.modalOverlay = 'blur(16px)'

  const theme = mounted && resolvedTheme === 'light' ? customLightTheme : customDarkTheme

  return (
    <RainbowKitProvider theme={theme} modalSize="compact">
      {children}
    </RainbowKitProvider>
  )
}

/**
 * Providers Component
 * Wraps the app with Web3 providers for wallet connection and blockchain interaction
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  }))

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitWithTheme>
            {children}
          </RainbowKitWithTheme>
        </QueryClientProvider>
      </WagmiProvider>
    </ThemeProvider>
  )
}
