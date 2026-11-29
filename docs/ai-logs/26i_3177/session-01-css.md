**Create css/style.css for The Velvet Cup, a 15-page specialty coffee house web application. Define CSS custom properties (--bg: #faf6f0, --surface: #ffffff, --ink: #2c1e16, --muted: #6e5a4f, --accent: #6f4e37, --gold: #c69c6d, --border: #e5dacb), a clean * { box-sizing: border-box; margin: 0; padding: 0; } reset, a responsive dark-espresso header with brand logo/title and navigation links, a centered main container (max-width: 1100px), reusable card/button styles, and a subtle footer. Keep it clean, semantic, and ready to scale across all 15 pages.**

Checking git status and branch info.

Created style.css as the shared stylesheet for The Velvet Cup across all 15 pages.

Summary of What Was Added

  
Design Tokens (:root): Defined --bg: #faf6f0, --surface: #ffffff, --ink: #2c1e16, --muted: #6e5a4f, --accent: #6f4e37, --gold: #c69c6d, and --border: #e5dacb, along with supporting layout/radius/shadow variables (--espresso, --accent-hover, --gold-soft, --max-width: 1100px, etc.).

  
Reset & Base Typography: Applied * { box-sizing: border-box; margin: 0; padding: 0; }, sticky-footer flex body layout (min-height: 100vh), accessible :focus-visible outlines, and editorial serif headings paired with sans-serif body text.

  
Responsive Dark-Espresso Header: Styled .site-header / body > header with an espresso gradient, gold bottom border, .brand (with .brand-mark and .brand-tagline), wrapping .site-nav / header nav links, .active / [aria-current="page"] states, and mobile stacking under 768px.

  
Centered Main Container: Configured main and .container with max-width: 1100px (margin: 0 auto) plus .section, .section-header, .eyebrow, .lead, and .page-hero / .page-hero--espresso.

  
Reusable Grids, Cards, Buttons & Forms: Included .grid, .grid-2, .grid-3, .card (with .card-media, .card-header, .card-meta / .price, .card-actions, .badge), .btn variants (.btn-primary, .btn-secondary, .btn-gold, .btn-sm), and styled form controls (.form-group, inputs, select, textarea).

  
Subtle Footer & Accessibility: Added .site-footer / body > footer with a muted --surface background, --border top divider, .footer-links, responsive breakpoints (900px, 768px), and @media (prefers-reduced-motion: reduce).

  
Verification

  
Checked brace balance and line count on css\style.css (612 lines, 81 opening and 81 closing braces) and reviewed the file contents directly. No HTML pages exist in the repository yet to test live rendering against.