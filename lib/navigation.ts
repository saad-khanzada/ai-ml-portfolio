// Primary navigation. Contact is the header button, or the last link when the
// header button is the booking call (see components/Navbar.tsx).
// Set `available: false` to show an item as unavailable without a broken link.
export const navigationItems = [
  {label: 'Home', href: '/', available: true},
  {label: 'Services', href: '/services', available: true},
  {label: 'Work', href: '/projects', available: true},
  {label: 'Insights', href: '/articles', available: true},
  {label: 'About', href: '/about', available: true},
] as const

export const contactNavigationItem = {label: 'Contact', href: '/contact'} as const

// Secondary pages listed in the footer only.
export const footerNavigationItems = [
  ...navigationItems.filter((item) => item.href !== '/' && item.available),
  contactNavigationItem,
] as const
