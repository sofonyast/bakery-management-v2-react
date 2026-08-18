# Bakery Management V2

A complete web-based bakery management system built with React 19, TypeScript, and Vite.

## Features

- **Dashboard** — Stats cards, 7-day revenue chart, role-specific sections
- **Product Management** — CRUD with search, category filter, active/inactive toggle
- **Point of Sale** — Product grid, cart, quantity controls, checkout with receipt
- **Inventory Management** — Stock view sorted by level, inline restock, low stock highlighting
- **Production Tasks** — Status workflow (Pending → In Progress → Ready)
- **Sales History** — Date range filter, CSV export, receipt details

## Tech Stack

- React 19 + TypeScript
- Vite (build tool)
- Vitest (testing)
- @testing-library/react + @testing-library/user-event

## Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/bakery-management-V2.git
cd bakery-management-V2

# Install dependencies
npm install

# Run tests
npm test

# Run dev server
npm run dev
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npx vitest run src/test/Dashboard.test.tsx
```

## Default User

The app uses a default admin user for all operations.

## Project Structure

```
src/
├── components/
│   ├── common/          # Modal, SearchBar
│   ├── Layout/          # Navbar, Sidebar
│   ├── Dashboard/       # Dashboard with stats
│   ├── Products/        # Product list and form
│   ├── POS/             # Point of Sale
│   ├── Inventory/       # Inventory management
│   ├── Production/      # Production tasks
│   └── Sales/           # Sales history
├── context/             # AppContext with state management
├── hooks/               # Custom hooks
├── types/               # TypeScript types
├── data/                # Mock data
└── test/                # Test files
```

## License

MIT
