# StudentConnect

## Overview
StudentConnect is a web-based campus committee Hostel management and student concern tracking platform. It facilitates seamless communication between students, department representatives and committee supervisors. Students can submit concerns across various categories, track resolution statuses in real time, view meal schedules and submit feedback. Representatives and committee admins can review incoming issues, assign leadership roles, broadcast announcements and monitor resolution statistics.

## Features

- Role-based Authentication: Secure access for Students, Representatives and Hostel Committee Admins.
- Student Concern Reporting: Categorized concern submission with anonymous reporting options and real-time status updates (Pending, In Progress, Resolved).
- Representative Directory & Dashboard: Assigned department representatives can view category-specific concerns, update statuses and submit response messages.
- Committee Admin Portal: Centralized supervisor dashboard providing aggregate metrics, student user management, role assignments, concern oversight and feedback tracking.
- Campus Announcements: Administrative module for broadcasting system-wide notifications to campus members.
- Meal Schedules & Ratings: Features for viewing daily/weekly meal menus and submitting feedback.

## Technology Stack

### Frontend
- React 18
- Vite
- React Router DOM
- React Icons
- React Hot Toast
- Axios

### Backend
- Node.js
- Express.js
- JSON Web Token (JWT)
- BcryptJS
- CORS

### Database
- Supabase (PostgreSQL)

### Deployment Configuration
- Vercel (Frontend configuration via `vercel.json`)
- Render (Backend configuration via `render.yaml`)

## Project Structure

```text
StudentConnect/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── ratingRoutes.js
│   │   └── studentRoutes.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   └── server.js
│   ├── .env.example
│   ├── database_schema.sql
│   ├── package.json
│   └── render.yaml
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   └── rep/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
└── README.md
```

## How to Run the Project

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Supabase account and database project

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure the environment variables in `.env` (refer to the Environment Variables section below).

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend server will run on `http://localhost:5000`.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Configure the frontend environment variable:
   ```text
   VITE_API_URL=http://localhost:5000/api
   ```

5. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend development server will run on `http://localhost:3000`.

### Environment Variables

#### Backend (`backend/.env`)
```text
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

#### Frontend (`frontend/.env`)
```text
VITE_API_URL=http://localhost:5000/api
```

## Application Usage

1. Student Access:
   - Register a new student account or sign in.
   - Navigate to Report Issue to log a concern with relevant details and optional anonymous masking.
   - Monitor status updates on registered concerns.
   - View daily/weekly meal menus and submit ratings.

2. Representative Access:
   - Sign in with an assigned representative account.
   - Access the Representative Dashboard to view concerns filed under assigned categories.
   - Update concern status (In Progress, Resolved) and attach response notes.

3. Hostel Committee Admin Access:
   - Sign in at `/admin/login`.
   - Access aggregate concern metrics, total student registrations and active representative numbers.
   - Assign roles (Secretary, Joint Secretary, Mess Rep, Cleanliness Rep) to registered users.
   - Broadcast system notifications and inspect overall feedback.

## API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Register a new user account
- `POST /api/auth/login` - Sign in as a student or representative
- `POST /api/auth/admin-login` - Sign in as a committee administrator
- `GET /api/auth/me` - Fetch authenticated user profile details

### Student & Concern Routes (`/api/student` / `/api/complaints`)
- `POST /api/student/complaints` - Submit a new student concern
- `GET /api/student/complaints` - List submitted concerns for the current user
- `GET /api/student/representatives` - View representative directory

### Representative Routes (`/api/rep`)
- `GET /api/rep/dashboard` - View assigned category concerns
- `PUT /api/rep/complaints/:id` - Update concern status and reply note

### Committee Admin Routes (`/api/admin`)
- `GET /api/admin/dashboard` - Fetch system summary statistics
- `GET /api/admin/students` - List registered students
- `PUT /api/admin/students/:id/role` - Assign or update user roles
- `GET /api/admin/representatives` - List committee representatives
- `GET /api/admin/complaints` - View and filter all system concerns
- `GET /api/admin/ratings` - Fetch feedback and ratings
- `POST /api/admin/notifications` - Broadcast an announcement
- `GET /api/admin/notifications` - Retrieve list of announcements

### Menu & Rating Routes (`/api/menu`, `/api/ratings`)
- `GET /api/menu/today` - Fetch today's meal schedule
- `GET /api/menu/weekly` - Fetch weekly meal plan
- `POST /api/ratings` - Submit meal rating and feedback

## Deployment

The repository includes preconfigured deployment settings:
- Frontend: Configured for deployment on Vercel (`frontend/vercel.json`).
- Backend: Configured for web service deployment on Render (`backend/render.yaml`).

## Author

- Theebikasri Jagadeesh ([@theebikasri](https://github.com/theebikasri))
