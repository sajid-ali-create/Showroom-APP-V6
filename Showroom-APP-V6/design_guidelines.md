# Car Showroom Management System - Design Guidelines

## Design Approach: Material Design System
**Rationale**: This is a data-intensive business management application requiring robust data visualization, clear hierarchy, and efficient workflows. Material Design provides excellent patterns for enterprise dashboards, complex forms, and information-dense interfaces.

## Layout System

**Spacing**: Use Tailwind units of 2, 4, 6, 8, and 12 consistently (p-4, gap-6, m-8, py-12)

**Grid Structure**: 
- Dashboard: 12-column grid for flexible stat cards and widgets
- Tables: Full-width with responsive horizontal scroll on mobile
- Forms: Two-column layouts on desktop (grid-cols-1 md:grid-cols-2), single column on mobile
- Sidebar: Fixed 280px width with collapsible mobile drawer

**Page Layout**:
- Top navigation bar (h-16) with logo, search, and user profile
- Left sidebar navigation with icon + label menu items
- Main content area with breadcrumbs and page title
- Content max-width: max-w-7xl with px-6 padding

## Typography

**Font Stack**: Inter or Roboto via Google Fonts
- **Headings**: 
  - H1: text-3xl font-bold (Dashboard titles)
  - H2: text-2xl font-semibold (Section headers)
  - H3: text-xl font-medium (Card titles, table headers)
- **Body**: text-base font-normal (Standard content)
- **Small**: text-sm (Labels, helper text, table data)
- **Micro**: text-xs (Timestamps, metadata)

## Component Library

### Navigation
- **Sidebar**: Vertical menu with icons (24px) + labels, active state with emphasized background
- **Top Bar**: Logo left, global search center, notifications + profile right
- **Breadcrumbs**: text-sm with chevron separators

### Dashboard Cards
- **Stat Cards**: 4-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
  - Icon (48px), large number (text-3xl), label below (text-sm)
  - Subtle border, rounded-lg, p-6
- **Chart Cards**: Full-width or half-width, with header toolbar (title + filter dropdown)

### Data Tables
- **Header**: Sticky headers with sort indicators, filter icons
- **Rows**: Alternating row backgrounds for readability, hover state
- **Actions**: Right-aligned icon buttons (Edit, Delete, View)
- **Pagination**: Bottom-right with page numbers and items-per-page selector
- **Search/Filter Bar**: Top of table with input field and filter chips

### Forms
- **Input Fields**: Outlined style with floating labels
- **Labels**: text-sm font-medium, mb-2
- **Required Indicators**: Asterisk after label
- **Validation**: Error messages below field in text-sm
- **Buttons**: Contained primary, outlined secondary, ghost tertiary
- **File Upload**: Drag-and-drop zone for car images with thumbnail previews

### Car Inventory Cards
- **Grid View**: 3-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- **Card Structure**: 
  - Image carousel (16:9 aspect ratio) with navigation dots
  - Vehicle title (Make Model Year) - text-lg font-semibold
  - Key specs in 2-column grid: Mileage, Price, Registration, Status
  - Action buttons: View Details, Edit, Mark Sold
  - Status badge (top-right corner): Available, Sold, Reserved

### Modals & Dialogs
- **Overlay**: Centered modal with max-width constraints (max-w-2xl for forms, max-w-6xl for car details)
- **Header**: Title + close button
- **Footer**: Action buttons right-aligned (Cancel, Save/Submit)

### Payment Tracking Components
- **Payment Status Badges**: Chip-style with icons - Paid in Full, Partial Payment, Pending
- **Payment Timeline**: Vertical stepper showing payment installments with dates and amounts
- **Balance Indicator**: Progress bar showing paid vs remaining amount

### Expense Module
- **Date Range Picker**: Calendar dropdown for filtering expenses
- **Expense Cards**: Category icon, amount (text-2xl), percentage change from previous period
- **Expense Table**: Categorized rows with date, description, amount, category tag

### Reports Section
- **Filter Panel**: Sticky left sidebar with date range, category checkboxes, export button
- **Charts**: Bar charts for monthly sales, line graphs for trends, donut for expense categories
- **Summary Cards**: Total sales, total purchases, profit/loss with trend indicators

### Invoice Preview
- **Layout**: Two-column (showroom details left, customer details right)
- **Line Items Table**: Product details, quantity, unit price, total
- **Footer**: Subtotal, tax, grand total with emphasized typography
- **Print Button**: Top-right corner with printer icon

## Interactions & States

**Buttons**: Elevation on hover, subtle press animation
**Links**: Underline on hover for text links
**Loading States**: Skeleton screens for tables, spinner for buttons
**Empty States**: Centered illustration + message + CTA button
**Notifications**: Top-right toast messages with auto-dismiss

## Accessibility
- Keyboard navigation throughout (focus states with visible outlines)
- ARIA labels for icon-only buttons
- Form validation with clear error messaging
- High contrast text for readability
- Responsive touch targets (min 44x44px)

## Images
**Car Images**: Required for inventory cards and detail views. Each car should display multiple photos in carousel format. Gallery view allows fullscreen preview. Upload interface supports drag-and-drop with instant thumbnail generation.

**Dashboard**: No hero image - focus on data visualization and quick actions. Application prioritizes functionality over decorative imagery.