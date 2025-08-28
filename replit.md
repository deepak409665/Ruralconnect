# RuralConnect+

## Overview

RuralConnect+ is a digital collaboration platform that connects villagers, innovators, government officials, and administrators to address rural problems through structured workflows. Villagers post problems and ideas, innovators propose solutions, government officials review and approve initiatives, while administrators manage the platform. The application features role-based dashboards, real-time collaboration tools, voting systems, and comprehensive status tracking for rural development initiatives.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Real-time Communication**: WebSocket integration for live notifications and updates

### Backend Architecture
- **Server**: Express.js with TypeScript running in ESM mode
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **File Upload**: Multer middleware for handling file attachments and voice notes
- **API Design**: RESTful API endpoints with role-based middleware for authorization
- **WebSocket Server**: Real-time communication using ws library for notifications and live updates

### Data Storage Solutions
- **Database**: PostgreSQL with Neon Database serverless hosting
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Design**: Comprehensive relational schema supporting users, ideas, solutions, comments, votes, challenges, notifications, collaborations, and categories
- **File Storage**: Local file system storage for uploads with organized directory structure

### Authentication and Authorization
- **Multi-role System**: Four distinct user roles (villager, innovator, government, admin) with role-specific permissions
- **JWT Implementation**: Secure token-based authentication with middleware protection
- **Session Management**: Token storage in localStorage with automatic refresh mechanisms
- **Authorization Middleware**: Role-based access control for API endpoints and dashboard features

### External Dependencies
- **Neon Database**: Serverless PostgreSQL hosting for production database
- **Radix UI**: Accessible component primitives for consistent user interface
- **TanStack Query**: Sophisticated data fetching and caching layer
- **Date-fns**: Date manipulation and formatting utilities
- **Zod**: Runtime type validation and schema definition
- **Class Variance Authority**: Type-safe component variant management