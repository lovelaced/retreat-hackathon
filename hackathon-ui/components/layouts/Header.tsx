'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CustomConnectButton } from '@/components/CustomConnectButton'
import { useHackathonContract } from '@/hooks/useHackathonContract'
import { useAccount } from 'wagmi'
import { ThemeToggle } from '@/components/ThemeToggle'

export function Header() {
  const pathname = usePathname()
  const { address } = useAccount()
  const { useIsOrganizer, useIsOwner } = useHackathonContract()
  const { data: isOrganizer } = useIsOrganizer(address)
  const isOwner = useIsOwner()

  const navItems = [
    { href: '/', label: 'Projects', show: true },
    { href: '/organizer', label: 'Manage', show: isOrganizer || isOwner },
    { href: '/admin', label: 'Admin', show: isOwner },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[var(--color-background)]/95 backdrop-blur-xl" style={{ borderColor: 'var(--color-border)' }}>
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex h-16 md:h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group flex items-center">
            <span className="text-3xl font-black tracking-tighter text-[var(--color-foreground)] transition-all duration-300 group-hover:text-[var(--color-pink)]">
              Retreat<span className="text-[var(--color-pink)]">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.filter(item => item.show).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  relative text-sm font-medium uppercase tracking-wider
                  transition-colors duration-300
                  ${pathname === item.href
                    ? 'text-[var(--color-pink)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-foreground)]'
                  }
                `}
              >
                {item.label}
                {pathname === item.href && (
                  <span className="absolute -bottom-6 left-0 right-0 h-0.5 bg-[var(--color-pink)]" />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="hidden md:block">
              <CustomConnectButton />
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center gap-4 pb-3 border-t pt-3 bg-[var(--color-background)]" style={{ borderColor: 'var(--color-border)' }}>
          {navItems.filter(item => item.show).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                text-sm font-medium uppercase tracking-wider
                transition-colors duration-300
                ${pathname === item.href
                  ? 'text-[var(--color-pink)]'
                  : 'text-[var(--color-text-secondary)]'
                }
              `}
            >
              {item.label}
            </Link>
          ))}
          <div className="ml-auto">
            <CustomConnectButton />
          </div>
        </nav>
      </div>
    </header>
  )
}
