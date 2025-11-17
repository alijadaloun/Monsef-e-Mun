# User Endpoints Test Report

## Overview
This document provides comprehensive test cases for all user-related endpoints in the eMunicipality API.

**Base URL:** `http://localhost:3000/api/users`

---

## 1. GET /api/users - List All Users

### Description
Retrieve a list of all users with optional filtering by role, active status, and search term.

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Query Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `role` | string | No | Filter by role name | `admin`, `citizen` |
| `is_active` | string | No | Filter by active status | `true`, `false`, `1`, `0` |
| `search` | string | No | Search by name or email | `john` |

### Test Cases

#### Test 1.1: Get All Users (Success)
```http
GET /api/users
Authorization: Bearer {admin_token}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "items": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "first_name": "Ali",
        "last_name": "Jad",
        "email": "user@example.com",
        "phone": "+9611234567",
        "is_active": true,
        "is_email_verified": false,
        "created_at": "2024-01-01T00:00:00.000Z",
        "updated_at": "2024-01-01T00:00:00.000Z",
        "roles": ["citizen"]
      }
    ],
    "count": 1
  }
}
```
**Status Code:** `200 OK`

#### Test 1.2: Filter by Role
```http
GET /api/users?role=admin
Authorization: Bearer {admin_token}
```

**Expected Response:** `200 OK` with filtered users

#### Test 1.3: Filter by Active Status
```http
GET /api/users?is_active=true
Authorization: Bearer {admin_token}
```

**Expected Response:** `200 OK` with active users only

#### Test 1.4: Search Users
```http
GET /api/users?search=ali
Authorization: Bearer {admin_token}
```

**Expected Response:** `200 OK` with matching users

#### Test 1.5: Unauthorized Access
```http
GET /api/users
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Authentication required",
  "data": null
}
```
**Status Code:** `401 Unauthorized`

#### Test 1.6: Insufficient Permissions
```http
GET /api/users
Authorization: Bearer {non_admin_token}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Insufficient permissions",
  "data": null
}
```
**Status Code:** `403 Forbidden`

---

## 2. GET /api/users/{id} - Get User by ID

### Description
Retrieve a specific user by their UUID.

### Authorization
- **Required:** Yes
- **Role:** Any authenticated user

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | User unique identifier |

### Test Cases

#### Test 2.1: Get User by ID (Success)
```http
GET /api/users/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer {token}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "first_name": "Ali",
    "last_name": "Jad",
    "email": "user@example.com",
    "phone": "+9611234567",
    "is_active": true,
    "is_email_verified": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "roles": ["citizen"]
  }
}
```
**Status Code:** `200 OK`

#### Test 2.2: Invalid UUID Format
```http
GET /api/users/invalid-id
Authorization: Bearer {token}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "data": [
    {
      "field": "id",
      "message": "User ID must be a valid UUID",
      "value": "invalid-id"
    }
  ]
}
```
**Status Code:** `400 Bad Request`

#### Test 2.3: User Not Found
```http
GET /api/users/00000000-0000-0000-0000-000000000000
Authorization: Bearer {token}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "User not found",
  "data": null
}
```
**Status Code:** `404 Not Found`

#### Test 2.4: Unauthorized Access
```http
GET /api/users/123e4567-e89b-12d3-a456-426614174000
```

**Expected Response:** `401 Unauthorized`

---

## 3. POST /api/users - Create User

### Description
Create a new user account. If no roles are provided, defaults to 'citizen' role.

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Request Body
```json
{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "user@example.com",
  "password_hash": "$2b$10$hashedpasswordstring",
  "phone": "+9611234567",
  "roles": [1],
  "is_active": true,
  "is_email_verified": false
}
```

### Required Fields
- `first_name` (string, 1-150 chars)
- `last_name` (string, 1-150 chars)
- `email` (string, valid email, max 255 chars)
- `password_hash` (string, non-empty)

### Optional Fields
- `phone` (string, max 20 chars, nullable)
- `roles` (array of integers)
- `is_active` (boolean, default: true)
- `is_email_verified` (boolean, default: false)

### Test Cases

#### Test 3.1: Create User (Success)
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "newuser@example.com",
  "password_hash": "$2b$10$hashedpasswordstring",
  "phone": "+9611234567",
  "roles": [1],
  "is_active": true,
  "is_email_verified": false
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "first_name": "Ali",
    "last_name": "Jad",
    "email": "newuser@example.com",
    "phone": "+9611234567",
    "is_active": true,
    "is_email_verified": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "roles": ["citizen"]
  }
}
```
**Status Code:** `201 Created`

#### Test 3.2: Create User with Default Role
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password_hash": "$2b$10$hashedpasswordstring"
}
```

**Expected Response:** `201 Created` with default 'citizen' role assigned

#### Test 3.3: Missing Required Fields
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali"
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "data": [
    {
      "field": "last_name",
      "message": "Last name is required"
    },
    {
      "field": "email",
      "message": "Email is required"
    },
    {
      "field": "password_hash",
      "message": "Password hash is required"
    }
  ]
}
```
**Status Code:** `400 Bad Request`

#### Test 3.4: Invalid Email Format
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "invalid-email",
  "password_hash": "$2b$10$hashedpasswordstring"
}
```

**Expected Response:** `400 Bad Request` - Invalid email format

#### Test 3.5: Email Already Exists
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "existing@example.com",
  "password_hash": "$2b$10$hashedpasswordstring"
}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Email already exists",
  "data": null
}
```
**Status Code:** `409 Conflict`

#### Test 3.6: Phone Already Exists
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "new@example.com",
  "password_hash": "$2b$10$hashedpasswordstring",
  "phone": "+9611234567"
}
```

**Expected Response:** `409 Conflict` - Phone already exists

#### Test 3.7: Invalid Role IDs
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "user@example.com",
  "password_hash": "$2b$10$hashedpasswordstring",
  "roles": [999, -1]
}
```

**Expected Response:** `400 Bad Request` - Invalid role IDs

#### Test 3.8: Unauthorized Access
```http
POST /api/users
Content-Type: application/json

{
  "first_name": "Ali",
  "last_name": "Jad",
  "email": "user@example.com",
  "password_hash": "$2b$10$hashedpasswordstring"
}
```

**Expected Response:** `401 Unauthorized`

---

## 4. PUT /api/users/{id} - Update User

### Description
Update user information. All fields are optional.

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | User unique identifier |

### Request Body (All fields optional)
```json
{
  "first_name": "Maya",
  "last_name": "Updated",
  "email": "updated@example.com",
  "password_hash": "$2b$10$newhashedpassword",
  "phone": "+9619876543",
  "roles": [2],
  "is_active": false,
  "is_email_verified": true
}
```

### Test Cases

#### Test 4.1: Update User (Success)
```http
PUT /api/users/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Maya",
  "email": "updated@example.com",
  "roles": [2]
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "first_name": "Maya",
    "last_name": "Jad",
    "email": "updated@example.com",
    "phone": "+9611234567",
    "is_active": true,
    "is_email_verified": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:01:00.000Z",
    "roles": ["admin"]
  }
}
```
**Status Code:** `200 OK`

#### Test 4.2: No Fields Provided
```http
PUT /api/users/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer {admin_token}
Content-Type: application/json

{}
```

**Expected Response:**
```json
{
  "success": false,
  "message": "No fields provided to update",
  "data": null
}
```
**Status Code:** `400 Bad Request`

#### Test 4.3: Update Email (Conflict)
```http
PUT /api/users/123e4567-e89b-12d3-a456-426614174000
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "email": "existing@example.com"
}
```

**Expected Response:** `409 Conflict` - Email already exists

#### Test 4.4: User Not Found
```http
PUT /api/users/00000000-0000-0000-0000-000000000000
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Updated"
}
```

**Expected Response:** `404 Not Found`

#### Test 4.5: Invalid UUID
```http
PUT /api/users/invalid-id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "first_name": "Updated"
}
```

**Expected Response:** `400 Bad Request` - Invalid UUID format

---

## 5. PATCH /api/users/{id}/deactivate - Deactivate User

### Description
Deactivate a user account (set is_active to false).

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | User unique identifier |

### Test Cases

#### Test 5.1: Deactivate User (Success)
```http
PATCH /api/users/123e4567-e89b-12d3-a456-426614174000/deactivate
Authorization: Bearer {admin_token}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User deactivated successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "first_name": "Ali",
    "last_name": "Jad",
    "email": "user@example.com",
    "is_active": false,
    ...
  }
}
```
**Status Code:** `200 OK`

#### Test 5.2: User Not Found
```http
PATCH /api/users/00000000-0000-0000-0000-000000000000/deactivate
Authorization: Bearer {admin_token}
```

**Expected Response:** `404 Not Found`

#### Test 5.3: Unauthorized Access
```http
PATCH /api/users/123e4567-e89b-12d3-a456-426614174000/deactivate
```

**Expected Response:** `401 Unauthorized`

---

## 6. PATCH /api/users/{id}/reactivate - Reactivate User

### Description
Reactivate a user account (set is_active to true).

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | User unique identifier |

### Test Cases

#### Test 6.1: Reactivate User (Success)
```http
PATCH /api/users/123e4567-e89b-12d3-a456-426614174000/reactivate
Authorization: Bearer {admin_token}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User reactivated successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "is_active": true,
    ...
  }
}
```
**Status Code:** `200 OK`

#### Test 6.2: User Not Found
```http
PATCH /api/users/00000000-0000-0000-0000-000000000000/reactivate
Authorization: Bearer {admin_token}
```

**Expected Response:** `404 Not Found`

---

## 7. PATCH /api/users/{id}/verify-email - Verify User Email

### Description
Mark a user's email as verified (set is_email_verified to true).

### Authorization
- **Required:** Yes
- **Role:** `admin`

### Path Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | User unique identifier |

### Test Cases

#### Test 7.1: Verify Email (Success)
```http
PATCH /api/users/123e4567-e89b-12d3-a456-426614174000/verify-email
Authorization: Bearer {admin_token}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User email marked as verified",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "is_email_verified": true,
    ...
  }
}
```
**Status Code:** `200 OK`

#### Test 7.2: User Not Found
```http
PATCH /api/users/00000000-0000-0000-0000-000000000000/verify-email
Authorization: Bearer {admin_token}
```

**Expected Response:** `404 Not Found`

---

## Summary of Changes Made

### 1. Validation Middleware (`backend/middleware/validation.js`)
- ✅ Created comprehensive validation for all user endpoints
- ✅ Validates UUID format for user IDs
- ✅ Validates email format and uniqueness
- ✅ Validates phone number format
- ✅ Validates role IDs
- ✅ Validates query parameters

### 2. Controller Improvements (`backend/controllers/userController.js`)
- ✅ Fixed SQL GROUP BY clause to include all selected columns
- ✅ Improved error handling with consistent error responses
- ✅ Fixed status codes (409 for conflicts)
- ✅ Added DISTINCT to GROUP_CONCAT to prevent duplicate roles
- ✅ Improved query parameter handling for is_active filter

### 3. Route Improvements (`backend/routes/userRoutes.js`)
- ✅ Added validation middleware to all routes
- ✅ Fixed route order (specific routes before `/:id`)
- ✅ Added comprehensive Swagger documentation
- ✅ Added proper response schemas
- ✅ Added validation error responses

### 4. Swagger Documentation (`backend/config/swagger.js`)
- ✅ Added User schema component
- ✅ Updated all endpoint documentation with proper schemas
- ✅ Added detailed request/response examples
- ✅ Added proper status codes and error responses

---

## Production Readiness Recommendations

### 1. Security
- ⚠️ **CRITICAL:** Consider accepting `password` instead of `password_hash` and hash it server-side
- ⚠️ Add rate limiting to prevent brute force attacks
- ⚠️ Implement proper JWT authentication middleware
- ⚠️ Add input sanitization to prevent SQL injection (already using parameterized queries - good!)
- ⚠️ Add CORS configuration for production

### 2. Performance
- ✅ Consider adding pagination to GET /api/users endpoint
- ✅ Add database indexes on frequently queried fields
- ✅ Consider caching for user lookups

### 3. Validation
- ✅ Install `express-validator` for production: `npm install express-validator`
- ✅ Consider adding more robust phone number validation
- ✅ Add password strength validation if accepting passwords

### 4. Error Handling
- ✅ Add request logging middleware
- ✅ Add error tracking (e.g., Sentry)
- ✅ Improve error messages for better debugging

### 5. Testing
- ✅ Add unit tests for controllers
- ✅ Add integration tests for routes
- ✅ Add validation tests
- ✅ Add database transaction tests

---

## Postman Collection Import

You can import this collection into Postman. The base URL variable should be set to `http://localhost:3000`.

**Environment Variables:**
- `base_url`: `http://localhost:3000`
- `admin_token`: Your admin JWT token
- `user_token`: Your regular user JWT token
- `test_user_id`: A valid user UUID for testing

---

**Generated:** 2024-01-01  
**API Version:** 1.0.0  
**Last Updated:** After comprehensive code review and improvements

