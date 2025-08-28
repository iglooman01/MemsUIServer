# Overview

MemeStake is a cryptocurrency platform that combines meme coin staking with gamified user engagement. The application allows users to participate in task-based airdrops, stake various meme tokens, and earn rewards through a referral system. Built as a full-stack web application, it features email-based authentication with OTP verification, social media task completion tracking, and a comprehensive staking mechanism for multiple cryptocurrency pools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React 18 with TypeScript and Vite as the build tool. The UI is built with shadcn/ui components on top of Radix UI primitives, styled with Tailwind CSS using a dark theme with cyan and emerald accents. The application uses wouter for lightweight client-side routing and TanStack Query for server state management. The component structure follows a modular approach with reusable UI components, custom hooks, and page-level components.

## Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API design. The application uses a layered architecture with separate concerns for routing, business logic, and data access. The storage layer is abstracted through an interface pattern, allowing for flexible database implementations. Currently uses an in-memory storage implementation but is designed to easily switch to persistent storage solutions.

## Database Design
Uses Drizzle ORM with PostgreSQL as the target database. The schema includes tables for users, tasks, user-task relationships, airdrops, staking pools, and user stakes. The database supports email-based authentication with OTP verification, referral tracking, task completion monitoring, and comprehensive staking functionality with multiple pool support.

## Authentication System
Implements a passwordless authentication flow using email and OTP (One-Time Password) verification. Users register with just an email address, receive a 6-digit OTP code, and gain access upon successful verification. The system includes referral code generation and tracking for user acquisition incentives.

## Task Management System
Features a gamified task completion system where users complete social media tasks (Twitter, Discord, Telegram, YouTube) to earn rewards. Tasks are tracked per user with completion status and timestamps. The system supports dynamic task creation and management through the admin interface.

## Staking Infrastructure
Provides a multi-pool staking system supporting various cryptocurrency tokens. Users can stake tokens in different pools with varying APY rates and reward structures. The system tracks user stakes, rewards calculation, and withdrawal mechanisms.

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database using `@neondatabase/serverless` for database connectivity
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect for schema management and queries

## UI Framework & Styling
- **Radix UI**: Comprehensive primitive component library providing accessible UI building blocks
- **Tailwind CSS**: Utility-first CSS framework for responsive design and theming
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind CSS

## Development Tools
- **Vite**: Modern build tool with hot module replacement and optimized production builds
- **TypeScript**: Static type checking for enhanced developer experience and code reliability
- **Replit Integration**: Development environment integration with cartographer and runtime error handling

## React Ecosystem
- **TanStack Query**: Server state management with caching, synchronization, and background updates
- **React Hook Form**: Form handling with validation using Zod schema validation
- **wouter**: Lightweight client-side routing solution as an alternative to React Router

## Utility Libraries
- **Zod**: Schema validation for type-safe form handling and API validation
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Conditional CSS class name utilities for dynamic styling