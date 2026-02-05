# RuralConnect+ 🌾

A comprehensive digital collaboration platform that connects villagers, innovators, government officials, and administrators to address rural problems through structured workflows.

## Overview

RuralConnect+ enables multi-stakeholder collaboration where:
- **Villagers** post problems and ideas with voice input support
- **Innovators** browse challenges and propose solutions
- **Government Officials** review and approve initiatives
- **Administrators** manage the platform and users

## Features

### Core Functionality
- ✅ **Multi-Role Authentication** - Four distinct user types with role-based dashboards
- ✅ **Problem Posting** - Rich text with file uploads, images, and voice notes
- ✅ **Real-time Collaboration** - WebSocket notifications and live updates
- ✅ **Voting System** - Community-driven idea validation
- ✅ **Status Tracking** - Comprehensive workflow status management
- ✅ **Role Switching** - Dynamic role switching for testing different perspectives

### Dashboard Features
- **Statistics Overview** - Ideas posted, solutions received, approved projects, community impact
- **Quick Actions** - Find collaborators, resources, community chat, support
- **Ideas Feed** - Filter by All, My Ideas, or Following
- **Status Tracker** - Visual pipeline of project statuses
- **Challenges Widget** - Urgent problems needing attention

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Shadcn/ui** for component library
- **TanStack Query** for server state management
- **Wouter** for lightweight routing
- **WebSocket** for real-time features

### Backend
- **Node.js** with Express.js
- **TypeScript** in ESM mode
- **JWT** authentication with bcrypt
- **Multer** for file uploads
- **WebSocket Server** for real-time communication

### Database
- **PostgreSQL** with Neon Database (serverless)
- **Drizzle ORM** for type-safe database operations
- **Comprehensive schema** supporting multi-role workflows

## Quick Start

### Prerequisites
- **Node.js 18+** (Download from [nodejs.org](https://nodejs.org/))
- **Git** (Download from [git-scm.com](https://git-scm.com/))

### Windows Setup Instructions

1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd ruralconnect-plus
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=your_neon_database_url
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. **Database Setup**
   ```bash
   # Generate and run migrations
   npm run db:generate
   npm run db:migrate
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Open your browser to `http://localhost:5000`
   - Register a new account or use the demo accounts

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run db:generate  # Generate database migrations
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio (database GUI)
```

## Project Structure

```
ruralconnect-plus/
├── client/src/              # Frontend React application
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Shadcn/ui components
│   │   ├── quick-post-form.tsx
│   │   ├── ideas-feed.tsx
│   │   ├── status-tracker.tsx
│   │   └── role-switch-modal.tsx
│   ├── pages/              # Application pages
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   └── App.tsx             # Main application component
├── server/                 # Backend Express application
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes and WebSocket setup
│   ├── storage.ts          # Database interface
│   └── vite.ts             # Vite development integration
├── shared/                 # Shared TypeScript schemas
│   └── schema.ts           # Database schema and types
├── uploads/                # File upload storage
└── package.json            # Dependencies and scripts
```

## Database Schema

The application uses a comprehensive relational schema:

- **Users** - Multi-role user management (villager, innovator, government, admin)
- **Categories** - Idea categorization system
- **Ideas** - Problem posts with rich metadata
- **Solutions** - Proposed solutions to ideas
- **Comments** - Discussion system
- **Votes** - Community voting mechanism
- **Notifications** - Real-time notification system
- **Collaborations** - Team collaboration features
- **Challenges** - Urgent problem tracking

## User Roles & Permissions

### Villager (Problem Posters)
- Post problems and ideas
- Upload images and voice notes
- Vote and comment on solutions
- Track progress of their submissions

### Innovator (Solution Providers)
- Browse community challenges
- Submit innovative solutions
- Collaborate with teams
- Access leaderboards and metrics

### Government Official (Reviewers)
- Review and approve/reject submissions
- Access secure messaging
- Generate impact reports
- Manage public initiatives

### Administrator (Platform Managers)
- Manage all users and content
- Content moderation tools
- Analytics dashboard
- Security and system settings

## Development Features

### Real-time Communication
- WebSocket integration for instant notifications
- Live status updates across all connected clients
- Secure token-based WebSocket authentication

### File Upload System
- Support for images, documents, and voice notes
- Organized storage in `/uploads` directory
- File type validation and security measures

### Responsive Design
- Mobile-first responsive layout
- Dark/light theme support
- Accessible component design

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/switch-role` - Switch user role

### Ideas & Content
- `GET /api/ideas` - Fetch ideas (with filtering)
- `POST /api/ideas` - Create new idea
- `POST /api/ideas/:id/vote` - Vote on idea
- `GET /api/categories` - Get categories

### Dashboard
- `GET /api/dashboard/stats` - User statistics
- `GET /api/notifications` - User notifications
- `GET /api/challenges` - Active challenges

## Deployment

### Production Deployment on Replit
1. Connect your repository to Replit
2. Set environment variables in Replit Secrets
3. The application will automatically deploy on push to main branch

### Environment Variables for Production
```env
DATABASE_URL=your_production_database_url
JWT_SECRET=secure_random_string_for_production
NODE_ENV=production
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Common Issues

**Database Connection Issues**
- Verify your `DATABASE_URL` in `.env` file
- Ensure Neon Database is accessible
- Run `npm run db:migrate` to apply schema changes

**Port Already in Use**
- The app runs on port 5000 by default
- Kill existing processes: `taskkill /f /im node.exe` (Windows)
- Or change the port in `server/index.ts`

**WebSocket Connection Failed**
- Check if port 5000 is accessible
- Verify JWT token is being sent correctly
- Check browser console for connection errors

**File Upload Not Working**
- Ensure `/uploads` directory exists and is writable
- Check file size limits (default: 10MB)
- Verify Multer configuration in `server/routes.ts`

### Development Tips

- Use `npm run db:studio` for visual database management
- Check browser console for React errors
- Monitor server console for API errors
- Use the role switching feature to test different user perspectives

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For technical support or questions:
- Create an issue in the repository
- Check the troubleshooting section above
- Review the API documentation in the code

---

**Built with ❤️ for rural development and community collaboration**