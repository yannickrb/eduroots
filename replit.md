# EduRoots - AI-Powered Teaching Assistant

## Overview

EduRoots is a full-stack web application designed to assist South African teachers by generating CAPS-aligned educational resources using AI. The application allows teachers to create lesson plans, worksheets, and quizzes tailored to specific grades, subjects, and topics, while also providing an interactive AI assistant for teaching advice and support.

## System Architecture

### Technology Stack
- **Frontend**: React 18 with TypeScript, using Vite as the build tool
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for schema management
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Authentication**: Passport.js with local strategy and session-based auth
- **AI Integration**: OpenAI GPT-4o for content generation and chatbot functionality
- **State Management**: TanStack Query (React Query) for server state
- **Form Handling**: React Hook Form with Zod validation
- **Routing**: Wouter for client-side routing

### Architecture Pattern
The application follows a monorepo structure with clear separation between client, server, and shared code:
- **Client**: React SPA in `/client` directory
- **Server**: Express API in `/server` directory  
- **Shared**: Common schemas and types in `/shared` directory

## Key Components

### Frontend Architecture
- **Component-based UI**: Built with shadcn/ui components for consistent design
- **Route Protection**: Protected routes requiring authentication
- **Responsive Design**: Mobile-first approach with responsive sidebar navigation
- **Form Validation**: Client-side validation using Zod schemas
- **Error Handling**: Global error boundaries and toast notifications
- **Rate Limiting UI**: Real-time rate limit warnings and status indicators

### Backend Architecture
- **RESTful API**: Express.js server with modular route organization
- **Authentication Middleware**: Session-based auth with Passport.js
- **Database Layer**: Drizzle ORM with PostgreSQL for data persistence
- **AI Integration**: OpenAI API for content generation and chatbot responses
- **Session Management**: Express sessions with PostgreSQL session store
- **Rate Limiting**: Multi-tier rate limiting system for OpenAI API calls with per-user tracking

### Database Schema
- **Users Table**: Stores user authentication and profile information with persistent PostgreSQL storage
- **Resources Table**: Stores generated educational content with metadata, linked to users via foreign keys
- **Session Store**: PostgreSQL-backed session storage for user authentication
- **User Deletion**: Cascade deletion removes all user resources when account is deleted

## Data Flow

### Content Generation Flow
1. User submits content generation form (grade, subject, topic, type)
2. Frontend validates input using Zod schemas
3. Backend receives request and calls OpenAI API with CAPS-aligned prompts
4. Generated content is saved to database and returned to user
5. Frontend displays content in modal with save/export options

### Authentication Flow
1. User registers/logs in through authentication pages
2. Passport.js handles credential validation and session creation
3. Protected routes check authentication status via middleware
4. Session data persists across browser sessions

### Chatbot Flow
1. User sends message to AI assistant
2. Conversation history maintained in session storage
3. OpenAI API generates contextual responses
4. Chat history limited to last 10 messages for performance

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM
- **openai**: AI content generation and chatbot functionality
- **passport**: Authentication middleware
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework

### Development Dependencies
- **vite**: Fast build tool and dev server
- **typescript**: Type safety and developer experience
- **tsx**: TypeScript execution for development

## Deployment Strategy

### Production Build
- **Frontend**: Vite builds optimized React bundle to `/dist/public`
- **Backend**: esbuild bundles server code to `/dist/index.js`
- **Assets**: Static files served from Express in production

### Environment Configuration
- **Database**: Requires `DATABASE_URL` environment variable for PostgreSQL connection
- **AI**: Requires `OPENAI_API_KEY` for content generation
- **Sessions**: Uses `SESSION_SECRET` for session security (defaults to dev key)

### Replit Configuration
- **Development**: `npm run dev` starts both frontend and backend
- **Production**: `npm run build && npm run start` for deployment
- **Port Configuration**: Development on port 5000, production on port 80

## Changelog

```
Changelog:
- June 19, 2025. Initial setup
- June 19, 2025. Added persistent PostgreSQL database storage
- June 19, 2025. Implemented user deletion functionality with cascade delete
- June 19, 2025. Restricted subject options to English and Mathematics only
- June 28, 2025. Fixed navigation issues: CAPS links now navigate to specific subject tabs, resolved My Resources Select component error
- June 28, 2025. Implemented comprehensive rate limiting for OpenAI API calls with multi-tier limits (per-minute, per-hour, per-day) and real-time UI warnings
- June 28, 2025. Implemented two-role user system: Teacher and Administrator roles with grade-level selection for teachers, enhanced registration form with role-specific validation, updated sidebar to display formatted role titles with grades
- June 28, 2025. Added user profile editing functionality: Teachers can modify their grade assignments, profile information (name, school, subject), renamed Department to Subject throughout interface, removed High Quality Generation option to ensure cost-effective AI usage
- June 28, 2025. Fixed grade selector functionality in Settings page: resolved state management conflicts causing checkbox selections to revert, implemented proper state initialization and persistence, restricted grade levels to R-7 only
- June 28, 2025. Simplified topic selection: replaced complex auto-complete with free text input and contextual suggestions that change based on grade and subject selection, improved user experience with clearer guidance
- June 28, 2025. Enhanced export functionality: fixed PDF exports (now generates properly formatted HTML files for browser-based PDF conversion), improved Word document formatting with proper spacing, paragraph breaks, font sizing, and professional layout matching preview format
- June 29, 2025. Fixed PDF generation with PDFKit: replaced problematic Puppeteer approach with simplified text formatting, proper margins, and error handling, added user count limit of 100 users for POC
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```