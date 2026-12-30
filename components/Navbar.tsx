'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useRef} from 'react'
import {BookingLink} from '@/components/booking/BookingLink'
import {BOOKING_LABEL_SHORT} from '@/lib/booking'
import {contactNavigationItem, navigationItems} from '@/lib/navigation'

type NavbarProps = {
  name: string
  resumeUrl?: string | null
  /** The header button; without it, the button leads to Contact. */
  bookingHref?: string | null
}

function isCurrent(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
}

export function Navbar({name, bookingHref}: NavbarProps) {
  const menuRef = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname() ?? '/'

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false
  }

  function renderLinks(includeContact: boolean) {
    const items = includeContact
      ? [...navigationItems, {...contactNavigationItem, available: true}]
      : navigationItems
    return items.map((item) => (
      <li key={item.href}>
        {item.available ? (
          <Link
            href={item.href}
            onClick={closeMenu}
            aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ) : (
          <span aria-disabled="true" className="site-nav-unavailable">
            {item.label}
          </span>
        )}
      </li>
    ))
  }

  return (
    <header className="site-header">
      <div className="site-container site-header-inner">
        <Link href="/" className="site-brand" onClick={closeMenu}>
          {name}
        </Link>

        <nav className="site-desktop-nav" aria-label="Main navigation">
          <ul>{renderLinks(Boolean(bookingHref))}</ul>
        </nav>

        <div className="site-header-actions">
          {bookingHref ? (
            <BookingLink href={bookingHref} icon={false} className="site-button site-button-primary site-header-cta" onClick={closeMenu}>
              {BOOKING_LABEL_SHORT}
            </BookingLink>
          ) : (
            <Link
              href={contactNavigationItem.href}
              className="site-button site-button-primary site-header-cta"
              onClick={closeMenu}
              aria-current={isCurrent(pathname, contactNavigationItem.href) ? 'page' : undefined}
            >
              {contactNavigationItem.label}
            </Link>
          )}
          <details
            ref={menuRef}
            className="site-mobile-menu"
            onKeyDown={(event) => {
              if (event.key === 'Escape' && menuRef.current?.open) {
                event.preventDefault()
                closeMenu()
                menuRef.current.querySelector('summary')?.focus()
              }
            }}
          >
            <summary>Menu</summary>
            <nav aria-label="Mobile navigation">
              <ul>{renderLinks(true)}</ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
