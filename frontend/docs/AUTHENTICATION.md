# Authentication Architecture

This document explains the authentication flow, responsible files, and backend integration strategy for Aruna Traders.

## Login Flow

1. **User interaction:** The user enters credentials on the `/login` page (rendered by `src/pages/Login.tsx` using `src/components/auth/LoginForm.tsx`).
2. **Form Validation:** Basic field-level validation (email format, required fields) is handled locally inside `LoginForm.tsx`.
3. **Authentication Request:** The form triggers the `login()` function exposed by `AuthContext.tsx`.
4. **Service Call:** `AuthContext` delegates the API call to `authService.ts`.
5. **State Update:** Upon successful response, the JWT token is saved, and `AuthContext` updates the global application state (setting `isAuthenticated = true` and storing the `user` object).

## Files Responsible

- **`src/context/AuthContext.tsx`**: Manages global authentication state (`user`, `isAuthenticated`, `isLoading`).
- **`src/services/authService.ts`**: Handles all direct backend communication for authentication (login, logout, register, password reset).
- **`src/components/auth/LoginForm.tsx`**: Reusable UI component managing form state and validation.
- **`src/pages/Login.tsx`**: Page layout container for the authentication interface.

## Backend Endpoints (To Implement)

The frontend currently uses mocked placeholders. The following REST API endpoints need to be implemented on the backend:

- `POST /api/auth/login`: Accepts `{ email, password }`, returns JWT and user profile.
- `POST /api/auth/register`: Accepts `{ name, email, password }`, registers a new user.
- `POST /api/auth/logout`: Invalidates the current session/token on the server.
- `POST /api/auth/forgot-password`: Triggers a password reset email.

## JWT & Session Management (Future Implementation)

- **Token Storage**: The JWT should be stored securely. While `localStorage` is common, using **HttpOnly cookies** is highly recommended to mitigate XSS attacks.
- **Token Injection**: An Axios interceptor should be configured to automatically attach the JWT as a `Bearer` token in the `Authorization` header for all protected API requests.
- **Session Expiry**: The frontend should gracefully handle `401 Unauthorized` responses by automatically clearing local state and redirecting to `/login`.

## Database Schema (Backend)

The backend database will require the following foundational table structure for users:

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID/String | Primary Key | Unique user identifier. |
| `name` | String | Not Null | Full name of the user. |
| `email` | String | Unique, Not Null | User's email address used for login. |
| `password_hash` | String | Not Null | Securely hashed password. |
| `role` | Enum | Default 'user' | Access control (e.g., 'user', 'admin'). |
| `created_at` | Timestamp | | Account creation date. |

## Password Hashing Notes

- **Never store plain-text passwords.**
- The backend MUST hash passwords before saving them to the database using strong algorithms like **bcrypt**, **Argon2**, or **scrypt**.
- Password comparison happens strictly on the backend during the `POST /api/auth/login` request.
