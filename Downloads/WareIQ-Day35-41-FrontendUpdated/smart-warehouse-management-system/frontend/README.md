# WareIQ - Smart Warehouse Management System Foundation

This is the core architecture and system foundation for **WareIQ**.

## Getting Started

### 1. Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 2. Installation
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## System Overview
- **Tech Stack**: React + Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Framer Motion, Lucide Icons.
- **Features**: Role-based authentication, protected routes, responsive dashboard, and a reusable UI system.

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@wareiq.com` | `admin123` |
| **Staff** | `staff@wareiq.com` | `staff123` |

## Folder Structure
- `src/api`: Axios instance and interceptors.
- `src/components/ui`: Reusable UI components.
- `src/features`: Feature-based logic and Redux slices.
- `src/layouts`: Dashboard and Auth layouts.
- `src/routes`: Application routing and RBAC.
