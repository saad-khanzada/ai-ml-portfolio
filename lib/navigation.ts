// Primary navigation, shown in the desktop nav and the mobile Menu.
// Set `available: false` to show an item as unavailable without a broken link.
export const navigationItems = [
  {label: 'Home', href: '/', available: true},
  {label: 'Projects', href: '/projects', available: true},
  {label: 'Articles', href: '/articles', available: true},
  {label: 'About', href: '/about', available: true},
  {label: 'Contact', href: '/contact', available: true},
] as const

// The header button, also listed last in the mobile Menu and in the footer.
export const bookNavigationItem = {label: 'Book a Call', href: '/book'} as const

// Secondary pages listed in the footer.
export const footerNavigationItems = navigationItems.filter(
  (item) => item.href !== '/' && item.available,
)
