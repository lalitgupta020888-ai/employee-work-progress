# Employee Work Progress Tracking System

A web application for tracking employee work progress with role-based access control (Admin, Manager, and Employee).

## Features

- **Role-based Authentication**: Separate login for Admin, Manager, and Employee
- **Employee Dashboard**: Submit work details including:
  - Personal information (Name, ID, Department)
  - Task checkboxes (multiple selection)
  - Work description (textarea)
  - Additional notes (textarea)
- **Manager Dashboard**: View all employee submissions with department filtering
- **Admin Dashboard**: View all employee submissions with search and filter capabilities

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Demo Credentials

### Admin
- Username: `admin`
- Password: `admin123`

### Manager
- Username: `manager`
- Password: `manager123`

### Employee
- Username: `employee`
- Password: `employee123`

## Tech Stack

- React 18
- React Router DOM
- Formik (Form handling)
- Yup (Validation)
- TailwindCSS (Styling)
- Vite (Build tool)

## Project Structure

```
src/
  ├── components/
  │   ├── Login.jsx
  │   ├── EmployeeDashboard.jsx
  │   ├── ManagerDashboard.jsx
  │   ├── AdminDashboard.jsx
  │   └── ProtectedRoute.jsx
  ├── utils/
  │   └── auth.js
  ├── App.jsx
  ├── main.jsx
  └── index.css
```

## Usage

1. **Login**: Select your role and enter credentials
2. **Employee**: Fill out the work detail form and submit
3. **Manager/Admin**: View submitted work details from employees

## Data Storage

The application uses localStorage for data persistence. All submissions and user data are stored locally in the browser.

