'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Button } from './ui/button'

export function CustomConnectButton() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted
        const connected = ready && account && chain

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button onClick={openConnectModal} className="btn-premium">
                    Connect Wallet
                  </button>
                )
              }

              if (chain.unsupported) {
                return (
                  <Button onClick={openChainModal} variant="destructive">
                    Wrong network
                  </Button>
                )
              }

              return (
                <button
                  onClick={openAccountModal}
                  className="h-10 px-4 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-pink)] bg-transparent text-[var(--color-foreground)] font-mono text-sm transition-all duration-300"
                >
                  {account.displayName}
                </button>
              )
            })()}
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
