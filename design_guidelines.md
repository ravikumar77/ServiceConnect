# Design Guidelines: Two-Sided Service Marketplace

## Overview

**Platform:** ServiceHub - A professional marketplace connecting service providers with customers

**Design Philosophy:** Modern, clean, and trustworthy with warm, inviting aesthetics that encourage both providers and customers to engage confidently.

## Color System

### Primary Palette
- **Primary (Rose)**: `#F43F5E` - Main CTAs, highlights, active states
- **Secondary (Amber)**: `#F59E0B` - Accents, ratings, important info
- **Success (Emerald)**: `#10B981` - Confirmations, completed status
- **Warning (Orange)**: `#F97316` - Pending status, alerts
- **Destructive (Red)**: `#EF4444` - Errors, cancellations

### Neutral Palette (for Light Mode)
- **Background**: Pure white `#FFFFFF`
- **Surface**: `#F9FAFB` - Cards, sections
- **Border**: `#E5E7EB` - Subtle dividers
- **Text Primary**: `#111827` - Main content
- **Text Secondary**: `#6B7280` - Supporting text
- **Text Tertiary**: `#9CA3AF` - Metadata, captions

### Visual Hierarchy
- **Emphasis**: Rose primary for main CTAs
- **Secondary**: Gray for supporting actions
- **Tertiary**: Muted colors for metadata
- **Focus**: Blue ring on interactions

## Typography

**Font Stack:** Inter (Google Fonts), with system fallbacks

### Hierarchy
- **Display (Hero):** 3xl-4xl, font-bold (32-36px)
- **Heading 1:** 2xl-3xl, font-bold (24-30px)
- **Heading 2:** xl-2xl, font-semibold (20-24px)
- **Heading 3:** lg, font-semibold (18px)
- **Body:** base, font-normal (16px) - readable, conversational
- **Small:** sm, font-normal (14px) - supporting details
- **Caption:** xs, font-normal (12px) - metadata only

### Letter Spacing
- Headlines: -0.02em (tighter, more authoritative)
- Body: 0em (comfortable)
- UI labels: 0.025em (slight tracking for clarity)

## Spacing & Layout

**Spacing Scale:**
- xs: 4px (tight spacing, nested elements)
- sm: 8px (component padding)
- md: 12px (section spacing)
- lg: 16px (component gaps)
- xl: 24px (section separation)
- 2xl: 32px (page sections)
- 3xl: 48px (major sections)

**Container Strategy:**
- Max width: 7xl (80rem / 1280px)
- Padding: 16px mobile, 24px tablet, 32px desktop
- Column gaps: 24px (balanced breathing room)
- Grid: 1-column mobile, 2-column tablet, 3-4 columns desktop

## Component Library

### Navigation Header
- **Height:** 64px (larger for touchability)
- **Logo:** Left-aligned with icon + text
- **Navigation:** Center or right-aligned
- **User Menu:** Right-aligned with avatar
- **Sticky:** Always visible with subtle backdrop blur
- **Border:** Subtle bottom border for definition

### Service Cards
- **Layout:** Image top (16:9 aspect), content below
- **Image Height:** 200px minimum
- **Provider Info:** Small avatar in corner, hover reveals name
- **Price:** Large, prominent (18-20px), in primary color
- **Location:** Small icon + text below price
- **Rating:** Star icon + count (optional)
- **Hover State:** Subtle shadow lift, no drastic color changes
- **Border Radius:** 12px

### Booking Widget (Sticky)
- **Position:** Right sidebar on desktop, bottom drawer on mobile
- **Background:** White card with shadow
- **Price Display:** Large, bold, primary color
- **CTA Button:** Full-width, rose primary
- **Validation:** Clear error states with icons
- **Summary:** Clear breakdown of costs (rate × hours)

### Forms
- **Input Height:** 44px (comfortable touch target)
- **Label Placement:** Above input, medium weight
- **Placeholder:** Muted gray, helpful examples
- **Border:** 2px, gray, 4px radius
- **Focus State:** Blue ring + border color change
- **Error State:** Red border + icon
- **Success State:** Green checkmark on right

### Buttons
- **Primary:** Rose background, white text, 44px height minimum
- **Secondary:** Gray background, dark text
- **Ghost:** Transparent, dark text, hover lift
- **Icon:** 40px square, centered content
- **State:** Disabled = reduced opacity + disabled cursor
- **Border Radius:** 8px
- **Font Weight:** Medium (500)

### Status Badges
- **Pending:** Amber background + text
- **Confirmed:** Blue background + text
- **Completed:** Emerald background + text
- **Cancelled:** Red/destructive + text
- **Padding:** 6px 12px
- **Border Radius:** 6px (rounded pill)

### Cards
- **Background:** White / 2% gray
- **Border:** Subtle 1px gray border
- **Padding:** 24px (consistent inside)
- **Border Radius:** 12px
- **Shadow:** Subtle on default, medium on hover
- **Separation:** 8px minimum gap between adjacent cards

## Page Layouts

### Landing Page
1. **Hero Section** (80vh)
   - Background: Gradient (rose to amber) with overlay image
   - Headline: Large, bold, white
   - Subheadline: Supporting text, white
   - Search Bar: Prominent, centered, large input
   - CTA Buttons: Two contrasting actions

2. **Featured Categories** (4-column grid)
   - Icon + category name
   - Hover: Slight lift, icon scale
   - Responsive: 2 columns tablet, 1 mobile

3. **How It Works** (3-step timeline)
   - Large number + icon
   - Clear description
   - Visual connector lines

4. **Popular Services** (Carousel or grid)
   - Service cards with images
   - Provider name visible
   - Quick booking CTAs

5. **Trust Signals**
   - Statistics (e.g., "5000+ Services")
   - Customer testimonials with photos
   - Rating aggregates

6. **Footer CTA**
   - Two prominent buttons
   - "Become a Provider" vs "Browse Services"

### Service Discovery Page
- **Sidebar** (Left, 280px)
  - Search input
  - Category filters
  - Price range slider
  - Distance/location filter
  - Distance sort toggle
  - Show/hide on mobile
  
- **Results Grid** (Right, responsive)
  - 3 columns on desktop
  - 2 on tablet
  - 1 on mobile
  - Service cards
  - Empty state with helpful messaging

### Service Detail Page
- **Left Column** (2/3 width desktop)
  - Service hero image (large)
  - Provider profile card with bio
  - Service description
  - Details breakdown
  - Customer reviews/testimonials
  
- **Right Column** (1/3 width desktop)
  - Sticky booking widget
  - Rate display
  - Date/time/hours selectors
  - Price breakdown
  - Submit button

### Provider Dashboard
- **Header Stats** (4-column grid)
  - Total earnings
  - Active bookings
  - Services listed
  - Average rating

- **Quick Actions** (Buttons)
  - Create service
  - View schedule
  - Message history

- **Upcoming Bookings** (Table or list)
  - Service name
  - Customer
  - Date/time
  - Status badge
  - Quick actions

- **Services Grid** (3-column)
  - Service cards
  - Edit + Delete buttons
  - View bookings link

## Visual Effects

### Shadows
- **None:** Cards at rest
- **sm:** Card hover (elevation 1)
- **md:** Dropdowns, popovers
- **lg:** Modals, toasts
- **Use:** Sparingly - focus on whitespace instead

### Borders
- **Default:** 1px, gray-200
- **Focus:** 2px, primary color
- **Hover:** Slight darkening

### Border Radius
- **UI:** 8px (inputs, buttons)
- **Cards:** 12px (service cards, containers)
- **Corners:** 6px (badges, small components)
- **Full:** 9999px (avatars, pills)

### Transitions
- **Hover states:** 150ms ease-out
- **Click feedback:** 100ms
- **Loading states:** Smooth fade-in
- **No:** Scroll-triggered animations, parallax

## Accessibility

- **Color contrast:** WCAG AA minimum (4.5:1 for text)
- **Touch targets:** 44px minimum
- **Focus indicators:** Clear blue ring
- **Semantic HTML:** Proper heading hierarchy
- **ARIA:** Labels for interactive elements
- **Keyboard nav:** Full support, Tab order logical

## Mobile-First Approach

- **Mobile default:** Single column, large touch targets
- **Tablet (768px+):** 2 columns, sidebar toggles visible
- **Desktop (1024px+):** Full layouts, sticky sidebars
- **Large (1280px+):** Content centering, max-width constraints

## Dark Mode Support

- **Toggle:** User preference or system setting
- **Colors:** Invert grays, maintain contrast
- **Backgrounds:** Dark gray (#111827 → #F9FAFB)
- **Cards:** Elevated, 2% lighter than background
- **Text:** Inverted hierarchy
- **No:** Different accent colors between modes
