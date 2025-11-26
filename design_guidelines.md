# Design Guidelines: Data Sharing Platform Dashboard

## Design Approach

**System-Based Design**: Modern SaaS dashboard inspired by Linear, Stripe Dashboard, and Vercel's enterprise interfaces. This utility-focused application prioritizes data clarity, efficient workflows, and professional credibility over visual showmanship.

**Key Principles**:
- Data-first hierarchy: Metrics and tables are the heroes
- Scannable information architecture
- Consistent, predictable patterns
- Professional restraint over decorative elements

---

## Typography

**Font Families**:
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for numerical data, IDs, timestamps)

**Hierarchy**:
- Page titles: text-2xl, font-semibold
- Section headers: text-lg, font-semibold  
- Card titles: text-sm, font-medium, uppercase tracking-wide
- Body text: text-base, font-normal
- Captions/metadata: text-sm, font-normal
- Numbers/KPIs: text-3xl or text-4xl, font-bold (monospace)
- Table headers: text-xs, font-semibold, uppercase

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16 consistently
- Component padding: p-4 to p-6
- Section spacing: space-y-6 or space-y-8
- Card gaps: gap-4 or gap-6
- Page margins: px-6 lg:px-8

**Container Strategy**:
- Dashboard content: max-w-7xl mx-auto
- Forms/modals: max-w-2xl
- Full-width tables with horizontal scroll on mobile

---

## Component Library

### Authentication
**Login Screen**:
- Centered card (max-w-md) on minimal background
- Replit Auth button (primary, full-width)
- Platform logo/title above form
- Subtle footer with legal links

### Dashboard Layout
**Structure**:
- Top navigation bar: Fixed, full-width, h-16, with logo left, user menu right
- Main content area: py-8, with page title and breadcrumbs
- No sidebar - use top navigation tabs for sections

### KPI Cards
**Grid Layout**: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4
**Card Structure**:
- Border, rounded-lg, p-6
- Label (uppercase, small)
- Large numerical value (monospace font)
- Optional trend indicator or timestamp below
- Minimal hover state (subtle border change)

### Data Tables
**Headers**: Sticky, subtle border-bottom, uppercase small text
**Rows**: 
- Alternate row treatment (subtle zebra striping)
- py-3 px-4 cells
- Status badges: rounded-full px-3 py-1 text-xs font-medium
- Timestamp columns: monospace, text-sm
- Action buttons: text-sm, aligned right

**Status Indicators**:
- Pending: rounded-full badge
- Paid: checkmark icon + text
- Overdue: warning icon + text

### Forms & Modals
**Structure**:
- Labels: text-sm font-medium, mb-2
- Inputs: Full-width, rounded-md, border, px-3 py-2, text-base
- Focus states: prominent border change
- Buttons: px-4 py-2, rounded-md, font-medium
- Modal overlay: Fixed, centered, max-w-2xl

### Navigation
**Top Bar Tabs**:
- Dashboard, Shares, Requests, Ledger, Datasets
- Active state: border-bottom indicator
- text-sm font-medium spacing

---

## Page Layouts

### Dashboard (Home)
1. KPI Cards Grid (4 columns desktop, stacked mobile)
2. Recent Activity Table (5-10 rows)
3. Quick Actions Section (2-3 primary buttons)

### Shares Management
- Filter toolbar (search, status dropdown, date range)
- Comprehensive table with columns: Dataset, Owner, Recipient, Purpose, Status, Compensation, Date
- Row actions: View details, Edit, Revoke

### Ledger
- Transaction table: Date, Type, Amount, Dataset, Party, Status
- Running balance indicator
- Export functionality button

### Requests
- Card-based layout for pending approvals
- Each card: Requester info, dataset details, purpose, action buttons (Approve/Deny)

---

## Icons
**Library**: Heroicons (outline for general UI, solid for status indicators)
**Usage**:
- Navigation: 20px icons
- Status badges: 16px icons  
- Table actions: 16px icons
- KPI cards: optional 24px decorative icons

---

## Animations
Minimal and purposeful only:
- Page transitions: None
- Table loading: Simple spinner
- Form validation: Instant error text appearance
- Modals: Subtle fade-in (150ms)

---

## Accessibility
- Focus rings on all interactive elements
- ARIA labels for icon-only buttons
- Table headers properly associated
- Form inputs with visible labels
- Sufficient contrast for all text
- Keyboard navigation for tables and forms

---

## Images
No hero images. This is a functional dashboard - visual assets limited to:
- Company logo in navigation (SVG, max h-8)
- User avatars (circular, 32px or 40px)
- Empty states: Simple illustrations for "No data yet" scenarios

---

This design creates a professional, data-dense environment where users can efficiently monitor datasets, manage sharing agreements, track revenue, and process requests without visual distraction.