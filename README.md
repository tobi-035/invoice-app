# Invoicify — Invoice Management Application

A fully responsive, full-featured invoice management app built with **React + Vite**.
Supports create/read/update/delete, draft & payment workflows, status filtering, dark/light
mode, and full form validation. Data is persisted via **localStorage**.

---

## Live Demo

> (https://invoice-app-navy-five.vercel.app/).

---

## Setup Instructions

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/tobi-035/invoice-app
cd invoice-app

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build       # Outputs to /dist
npm run preview     # Preview the production build locally
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

---

## Architecture

```
src/
├── main.jsx                 # React entry point
├── App.jsx                  # Root: providers + router + global InvoiceForm
├── index.css                # Global styles, CSS custom properties for theming
│
├── context/
│   ├── ThemeContext.jsx      # Dark/light mode state + localStorage
│   └── InvoiceContext.jsx    # Invoice CRUD state, form open/close, localStorage
│
├── utils/
│   └── helpers.js           # generateId, formatDate, formatCurrency, calculateDueDate
│
├── components/
│   ├── Header.jsx           # Sidebar nav (desktop) / top bar (mobile)
│   ├── StatusBadge.jsx      # Colored pill badge (draft/pending/paid)
│   ├── FilterDropdown.jsx   # Checkbox dropdown for status filtering
│   ├── DeleteModal.jsx      # Confirmation dialog with focus trap + ESC
│   ├── InvoiceForm.jsx      # Slide-in drawer for create/edit with validation
│   └── EmptyState.jsx       # Illustration shown when no invoices match
│
└── pages/
    ├── InvoiceList.jsx      # Home: invoice list with filter + new button
    └── InvoiceDetail.jsx    # Single invoice view with actions
```

### Data Flow

- **InvoiceContext** holds the canonical invoice array. All mutations (create/update/delete/
  markAsPaid) go through this context and are synced to `localStorage` via `useEffect`.
- **ThemeContext** controls the `data-theme` attribute on `<html>`, toggling CSS custom
  property sets defined in `index.css`.
- The **InvoiceForm** component is mounted once at the App root and shown/hidden via
  CSS transforms. This avoids re-mounting costs and keeps scroll position consistent.
- **react-router-dom v6** handles navigation between the list page (`/`) and detail
  page (`/invoice/:id`).

---

## Trade-offs

| Decision | Reasoning |
|---|---|
| LocalStorage over backend | Keeps setup to `npm install + npm run dev` with zero external dependencies. Swapping in a REST/GraphQL backend is a one-file change in `InvoiceContext.jsx`. |
| Single global CSS file | Avoids CSS Modules or styled-components toolchain overhead for a focused-scope app. Class naming follows BEM-lite conventions to prevent collisions. |
| CSS custom properties for theming | Instant theme switching with zero JS overhead. All colour decisions live in one place at the top of `index.css`. |
| No external icon library | All SVG icons are inline, keeping the bundle tiny and removing a network dependency. |
| Form as a root-level drawer | Keeps the drawer persistent across page navigations, preventing re-render flicker when navigating from Detail → Form → List. |

---

## Accessibility Notes

- **Semantic HTML**: `<nav>`, `<main>`, `<article>`, `<address>`, `<ul>`/`<li>` list for
  invoice cards, proper heading hierarchy (`h1` per page).
- **Form labels**: Every `<input>` and `<select>` has an associated `<label>` via wrapping
  or `aria-label`.
- **Modal focus trap**: `DeleteModal` traps Tab/Shift+Tab focus within the dialog, focuses
  the Cancel button on mount, and closes on Escape.
- **Drawer ESC**: The `InvoiceForm` drawer also closes on Escape.
- **ARIA attributes**: `role="dialog"`, `aria-modal`, `aria-label`, `aria-invalid`,
  `aria-live="polite"` on error banners, `aria-expanded` on filter button.
- **Keyboard navigation**: All interactive elements are reachable via Tab; buttons use
  `<button>` elements (never `<div onClick>`).
- **Color contrast**: Status badge colours and all text/background combinations meet
  WCAG AA contrast ratios in both dark and light themes. The accent violet (`#7C5DFA`)
  is used only as a decorative/non-text element or paired with white text on dark
  backgrounds where contrast is sufficient.
- **Focus ring**: A global `:focus-visible` rule shows a clear 2px accent-coloured
  outline on all interactive elements.

---

## Improvements Beyond Requirements

- **Sample data on first load**: Five pre-seeded invoices across all three statuses let
  evaluators explore the app immediately without creating data manually.
- **Auto-computed item totals**: The `total` field per item updates live as Qty/Price change.
- **Invoice ID generation**: IDs follow the pattern `XX0000` (2 uppercase letters + 4 digits),
  matching the reference design spec.
- **Payment due auto-calculation**: Payment due date is computed from invoice date + terms
  on every save.
- **Mobile-first responsive design**: Layout adapts across 320px → 1440px with a horizontal
  top-bar nav on mobile and a vertical sidebar on desktop.
- **Smooth animations**: The form drawer uses a CSS cubic-bezier transition; the delete
  modal slides up on appear; page content fades in on route change.
- **Custom scrollbar styling** for a polished look in both themes.
