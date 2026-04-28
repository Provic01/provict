# Provic Familia - Family Memory Sharing Platform

A private family memory-sharing platform where invited members can upload, import, paste, view, scroll through, save, and interact with photos and videos.

## Features

### Authentication System
- User registration with admin approval
- Secure login with JWT tokens
- Password hashing with bcrypt

### User Roles
- **Admin**: Full control - approve/reject users, delete posts, manage all users
- **Member**: Upload and view content, like and comment on posts

### Media Management
- Upload images and videos from device
- Paste images directly (Ctrl+V)
- Import media via URL links
- All media stored in cloud storage (Cloudinary)
- File type and size validation

### Social Features
- Infinite scrolling feed
- Like and comment on posts
- Save/favorite posts
- Download media
- Full-screen lightbox view

### Admin Dashboard
- View platform statistics
- Approve/reject pending users
- Manage all users and posts
- View recent activity

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- shadcn/ui components
- Zustand for state management
- React Query for data fetching
- React Router for navigation

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Cloudinary for media storage
- Multer for file uploads

## Default Admin Account

- **Email**: provicadmin@gmail.com
- **Password**: admin123

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally or a MongoDB Atlas connection string
- Cloudinary account (for media storage)

### 1. Clone and Setup Backend

```bash
cd server
npm install
```

Create a `.env` file in the server directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/provic-familia
JWT_SECRET=your-secret-key-here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_EMAIL=provicadmin@gmail.com
ADMIN_PASSWORD=admin123
```

Start the backend:

```bash
npm start
# or for development with auto-restart
npm run dev
```

### 2. Setup Frontend

```bash
cd app
npm install
```

Create a `.env` file in the app directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 3. Build for Production

Frontend:
```bash
cd app
npm run build
```

The built files will be in the `dist` directory.

## Deployment

### Backend Deployment

1. Set up a MongoDB database (MongoDB Atlas recommended)
2. Configure environment variables on your hosting platform
3. Deploy the server folder to your preferred platform (Heroku, Railway, Render, etc.)

### Frontend Deployment

1. Update the `VITE_API_URL` in the `.env` file to point to your deployed backend
2. Build the frontend: `npm run build`
3. Deploy the `dist` folder to your preferred static hosting (Vercel, Netlify, etc.)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Posts
- `GET /api/posts` - Get all posts (paginated)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post with file upload
- `POST /api/posts/url-import` - Create post from URL
- `POST /api/posts/paste-upload` - Create post from pasted image
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Add comment
- `DELETE /api/posts/:id/comment/:commentId` - Delete comment
- `POST /api/posts/:id/save` - Save/unsave post

### Users (Admin)
- `GET /api/users` - Get all users
- `GET /api/users/pending` - Get pending users
- `PUT /api/users/:id/approve` - Approve user
- `PUT /api/users/:id/reject` - Reject user
- `DELETE /api/users/:id` - Delete user

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/users` - Get all users (paginated)
- `GET /api/admin/posts` - Get all posts (paginated)
- `DELETE /api/admin/posts/:id` - Delete any post

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Protected API routes
- Admin-only access control
- File type and size validation
- CORS configuration

## Mobile-First Design

The application is designed with a mobile-first approach:
- Responsive layout that works on all screen sizes
- Bottom navigation for mobile devices
- Touch-friendly interface
- Optimized media loading

## License

MIT License - Feel free to use this project for personal or commercial purposes.
