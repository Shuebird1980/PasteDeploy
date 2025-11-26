# DataShare - Enterprise Data Sharing Platform

## Overview
DataShare is an enterprise data sharing platform that enables organizations to manage datasets, track sharing agreements, monitor revenue recovery, and streamline data governance with a unified dashboard.

## Tech Stack
- **Frontend**: React with TypeScript, Tailwind CSS, Shadcn UI components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OIDC with Google, GitHub, email/password support)
- **Styling**: Tailwind CSS with Inter font (sans) and JetBrains Mono (mono)

## Project Structure

```
├── client/                # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   │   ├── ui/       # Shadcn UI primitives
│   │   │   └── navigation.tsx  # Main navigation header
│   │   ├── hooks/        # Custom React hooks
│   │   │   ├── useAuth.ts     # Authentication hook
│   │   │   └── use-toast.ts   # Toast notifications
│   │   ├── lib/          # Utility functions
│   │   │   ├── queryClient.ts # TanStack Query setup
│   │   │   ├── authUtils.ts   # Auth utilities
│   │   │   └── utils.ts       # General utilities
│   │   ├── pages/        # Page components
│   │   │   ├── landing.tsx    # Landing page (logged out)
│   │   │   ├── dashboard.tsx  # Dashboard with KPIs
│   │   │   ├── shares.tsx     # Sharing agreements
│   │   │   ├── requests.tsx   # Data requests
│   │   │   ├── ledger.tsx     # Revenue ledger
│   │   │   └── datasets.tsx   # Dataset management
│   │   ├── App.tsx       # Main app with routing
│   │   └── index.css     # Global styles & CSS variables
│   └── index.html        # HTML entry point
├── server/               # Backend Express application
│   ├── db.ts            # Database connection (Drizzle + Neon)
│   ├── index.ts         # Server entry point
│   ├── replitAuth.ts    # Replit OIDC authentication
│   ├── routes.ts        # API route handlers
│   ├── storage.ts       # Database operations interface
│   ├── static.ts        # Static file serving
│   └── vite.ts          # Vite dev server integration
├── shared/              # Shared types and schemas
│   └── schema.ts        # Drizzle schema definitions
└── design_guidelines.md # UI/UX design specifications
```

## Database Schema

### Tables
- **users**: User profiles from Replit Auth (id, email, firstName, lastName, profileImageUrl)
- **sessions**: Session storage for authentication
- **datasets**: Registered data assets (name, description, owner, dataType, recordCount)
- **shares**: Data sharing agreements (datasetName, owner, recipient, purpose, compensationStatus)
- **requests**: Data access requests (datasetName, requesterName, purpose, status)
- **ledger**: Revenue transactions (transactionType, amount, currency, status)

## API Endpoints

### Authentication
- `GET /api/login` - Initiate login flow
- `GET /api/callback` - OAuth callback
- `GET /api/logout` - Logout and end session
- `GET /api/auth/user` - Get current user profile

### Dashboard
- `GET /api/dashboard/kpis` - Get dashboard KPIs (datasets, shares, pending requests, revenue)

### Datasets
- `GET /api/datasets` - List all datasets
- `POST /api/datasets` - Create new dataset

### Shares
- `GET /api/shares` - List all sharing agreements
- `POST /api/shares` - Create new share
- `PATCH /api/shares/:id` - Update share status

### Requests
- `GET /api/requests` - List all data requests
- `POST /api/requests` - Create new request
- `PATCH /api/requests/:id` - Approve/deny request

### Ledger
- `GET /api/ledger` - List all transactions
- `POST /api/ledger` - Record new transaction

## Environment Variables
Required secrets (managed via Replit Secrets):
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `REPL_ID` - Replit project ID (auto-set)

## Development

### Running Locally
The application starts with `npm run dev` which:
1. Starts Express server for API
2. Starts Vite dev server for frontend
3. Both serve on port 5000

### Database Commands
- `npm run db:push` - Push schema changes to database
- `npm run db:push --force` - Force push schema (use carefully)

## Features

### Dashboard
- Real-time KPIs: Datasets count, active shares, pending requests, 24h revenue
- Recent shares table with compensation status
- Pending requests cards with approve/deny actions

### Sharing Agreements
- Create new sharing agreements with dataset, owner, recipient details
- Track compensation status (pending, paid, overdue)
- Search and filter by status

### Data Requests
- Card-based view of incoming data access requests
- Approve or deny pending requests
- Track request history and status

### Revenue Ledger
- Full transaction history (credits, debits, payments)
- Running balance calculation
- Inflow/outflow summaries
- Search and filter by transaction type

### Datasets
- Register and catalog data assets
- Track owner, data type, and record counts
- Search across dataset inventory

## User Preferences
- Design follows professional SaaS dashboard patterns
- Inter font for UI, JetBrains Mono for numbers/data
- Minimal hover animations, focus on data clarity
- Consistent spacing: small (2-4), medium (6-8), large (12-16) Tailwind units
