# Healthcare Booking System

## Project Overview
The Healthcare Booking System is a full-stack web application built using the MERN stack — MongoDB, Express.js, React.js, and Node.js. The goal of the project was to develop a platform where patients can book appointments with doctors, doctors can manage their availability, and an admin can oversee the entire platform. The frontend was scaffolded using Vite for faster development, and the database was hosted on MongoDB Atlas as a cloud solution.

## Tech Stack
- **Frontend**: React.js, Vite, React Router DOM v6
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas, Mongoose
- **Authentication**: JSON Web Tokens (JWT), bcryptjs

## Features

### Patient Features
- Register and log in, redirecting to a personalized dashboard.
- Browse all doctors with a live search filter by name or specialization.
- View doctor profiles and available (unbooked) time slots.
- Book an appointment by selecting a slot and adding optional notes.
- View all personal appointments with status indicators.
- Cancel any pending appointment (automatically freeing up the slot).

### Doctor Features
- Register and log in, redirecting to a doctor dashboard.
- Set up and update profile (specialization, experience, fees, phone, clinic address).
- Add available time slots by selecting dates and times.
- View all appointments booked by patients.
- Confirm or cancel pending appointments.

### Admin Features
- Secure admin account creation via a one-time setup route.
- Dashboard to manage the platform.
- View all registered doctors with their approval status and approve or revoke them.
- View all registered users across all roles and delete any non-admin user.
- View all appointments across the entire platform, fully populated with patient and doctor details.

## Backend Architecture
The backend is a REST API running on port 5000. It is structured into separate folders for configuration, controllers, middleware, models, and routes — following a clean MVC-like architecture.

- **Authentication**: Handled using JSON Web Tokens (expires in 7 days). Passwords are hashed using bcryptjs (salt round of 10).
- **Middleware**: A `protect` middleware verifies tokens, and an `authorizeRoles` middleware restricts access based on role.
- **Models**:
  - `User`: Stores name, email, hashed password, role, and approval flag.
  - `Doctor`: References the User and stores professional details and an embedded `availableSlots` array.
  - `Appointment`: References the patient (User) and doctor (Doctor), with date, time, status, and notes.

### API Routes
- `/api/auth`: Registration and login.
- `/api/doctors`: Doctor profile management, fetching doctor lists, and managing time slots.
- `/api/appointments`: Booking, fetching, updating status, and cancelling.
- `/api/admin`: Platform-wide user and appointment management, doctor approval.

## Frontend Architecture
The frontend is built with React.js using Vite and runs on port 5173.

- **State & Auth Management**: A global `AuthContext` (React Context API) stores user data and tokens in state and `localStorage` for session persistence.
- **Routing**: Handled by React Router DOM v6. A custom `ProtectedRoute` component ensures role-based access control, redirecting unauthorized users to `/login` or `/unauthorized`.
- **API Integration**: Axios is configured with a base URL, and an interceptor automatically attaches the `Authorization: Bearer <token>` header to all outgoing requests.
- **UI/UX**: The UI is responsive, utilizing CSS grid (`auto-fit` and `minmax`). Consistent navigation with role-appropriate links. Clean separation of concerns and sensitive config stored in `.env`.
