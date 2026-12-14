# Lost & Found Portal

## Project Description

Lost & Found Portal is a web-based application where people can report lost and found items, search listings, upload item images, and submit ownership claims to help belongings find their way back to their owners.

## Features

- User registration and login
- JWT authentication
- Lost and found item reporting
- Local image uploads
- Search and filtering
- Item create, read, update, and delete
- Ownership claims
- Claim approval and rejection
- Role-based authorization
- Admin dashboard
- Responsive frontend

## Technologies Used

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

### Frontend

- HTML
- CSS
- JavaScript
- Fetch API

### Security and utilities

- JWT
- bcryptjs
- Multer
- dotenv
- CORS

## Project Structure

```text
lost-found-portal/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── public/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── admin.html
│   ├── index.html
│   ├── item-details.html
│   ├── login.html
│   ├── my-claims.html
│   ├── profile.html
│   ├── register.html
│   └── report-item.html
├── uploads/
│   └── .gitkeep
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── TESTING.md
```

`node_modules/`, `.env`, and uploaded images are not included in the project tree.

## Installation

Clone the repository, then install its dependencies:

```bash
git clone REPOSITORY_URL
cd lost-found-portal
npm install
```

Replace `REPOSITORY_URL` with the repository address when one is available. Copy `.env.example` to `.env`, then set the local MongoDB connection and a long random JWT secret:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lost_found_portal
JWT_SECRET=your_long_random_secret
```

Make sure MongoDB is running, then start the development server:

```bash
npm run dev
```

The application opens at <http://localhost:5000>.

## API Endpoints

Protected endpoints require an `Authorization: Bearer TOKEN` header. Owner/admin access is noted where it applies.

### Authentication

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register a regular user | No |
| POST | `/api/auth/login` | Log in and receive a token | No |
| GET | `/api/auth/profile` | Get the current user's profile | Yes |

### Items

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| GET | `/api/items` | List items; supports search and filters | No |
| GET | `/api/items/:id` | View one item | No |
| POST | `/api/items` | Report a lost or found item | Yes |
| PUT | `/api/items/:id` | Update an item | Owner or admin |
| DELETE | `/api/items/:id` | Delete an item | Owner or admin |

### Claims

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| POST | `/api/claims` | Submit an ownership claim | Yes |
| GET | `/api/claims/my` | List the current user's claims | Yes |
| GET | `/api/claims/item/:itemId` | List claims for an item | Item owner or admin |
| PATCH | `/api/claims/:id/status` | Approve or reject a claim | Item reporter or admin |

### Admin

All admin endpoints require a logged-in admin user.

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| GET | `/api/admin/stats` | Get dashboard counts | Admin |
| GET | `/api/admin/users` | List users without passwords | Admin |
| PATCH | `/api/admin/users/:id/role` | Change a user's role | Admin |
| DELETE | `/api/admin/users/:id` | Delete another user | Admin |
| GET | `/api/admin/claims` | List all claims | Admin |
| DELETE | `/api/admin/items/:id` | Delete an item and its claims | Admin |

### Health

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| GET | `/api/health` | Check whether the API is running | No |

## Creating an Admin Account

There is no public admin registration endpoint. For local development:

1. Register a normal account.
2. Open MongoDB Compass and connect to the project database.
3. Open the `users` collection.
4. Change that account's `role` from `user` to `admin`.
5. Log in again to receive a fresh token with the current role and refresh the saved account data. The server still checks the current role in MongoDB on protected requests.

## How to Use

1. Register or log in.
2. Report a lost or found item.
3. Search available items and apply filters.
4. Open an item's details.
5. Submit a claim for a found item, if you believe it is yours.
6. The reporter can approve or reject submitted claims.
7. An admin can manage users, items, and claims from the dashboard.

## Author

Abdul Haseeb  
Software Engineering Student
