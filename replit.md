# MemeStake - Cryptocurrency Airdrop and Staking Platform

## Overview

MemeStake is a full-stack web application that combines cryptocurrency airdrop functionality with staking features. The platform allows users to register via email verification, complete social media tasks, claim MEMES token airdrops, and participate in staking pools. Built as a modern React frontend with an Express.js backend, the application emphasizes user engagement through gamified task completion and referral systems.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with a comprehensive design system featuring black and yellow theming
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful endpoints with structured error handling and request logging middleware

### Authentication & Security
- **Email Verification**: OTP-based authentication system with time-limited codes (10 minutes)
- **Email Service**: SendGrid integration for transactional emails with fallback logging
- **Session Management**: Secure session handling with PostgreSQL-backed storage
- **Data Validation**: Zod schemas for runtime type checking and validation

### Database Schema Design
The application uses a well-structured PostgreSQL schema with the following key entities:
- **Users**: Core user data with email verification, referral codes, and wallet addresses
- **Tasks**: Social media engagement tasks (Twitter, Discord, Telegram, YouTube)
- **UserTasks**: Junction table tracking user task completion status
- **Airdrops**: Token distribution records with claim status tracking
- **StakingPools**: Configurable staking opportunities with APY rates
- **UserStakes**: Individual user staking positions and rewards

### External Dependencies

**Database & Storage**:
- Neon Database (PostgreSQL) for serverless database hosting
- Drizzle ORM for database operations and migrations

**Email Services**:
- SendGrid for transactional email delivery (OTP codes, notifications)

**Frontend UI Libraries**:
- Radix UI for accessible, unstyled component primitives
- Tailwind CSS for utility-first styling
- Lucide React for consistent iconography

**Development Tools**:
- Replit integration for development environment
- ESBuild for production bundling
- TypeScript for type safety across the stack

**Third-Party Integrations**:
- Social media platforms (Twitter, Discord, Telegram, YouTube) for task verification
- Cryptocurrency wallet integration for token distribution
- BNB Chain for MEMES token transactions

The architecture prioritizes type safety, scalability, and user experience while maintaining a clean separation between frontend and backend concerns. The modular design allows for easy extension of features like additional task types, new staking pools, or integration with other blockchain networks.