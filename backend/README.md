# Question Paper Portal - Backend

A robust Node.js/Express backend API for the Question Paper Portal application.

## 🚀 Features

- **JWT Authentication** - Secure user authentication with role-based access
- **File Upload** - PDF upload with validation and storage
- **RESTful API** - Clean, well-documented API endpoints
- **MongoDB Integration** - Efficient data storage with Mongoose ODM
- **Security** - Rate limiting, CORS, helmet, and input validation
- **Error Handling** - Comprehensive error handling and logging
- **Admin Panel** - Administrative features for paper management

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd backend
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Environment Setup**
   \`\`\`bash
   cp .env.example .env
   # Edit .env with your configuration
   \`\`\`

4. **Start MongoDB**
   \`\`\`bash
   # Make sure MongoDB is running on your system
   mongod
   \`\`\`

5. **Seed the database** (Optional)
   \`\`\`bash
   npm run seed
   \`\`\`

6. **Start the server**
   \`\`\`bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   \`\`\`

## 🔧 Environment Variables

\`\`\`env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/question-paper-portal
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
\`\`\`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh JWT token

### Papers
- `GET /api/papers` - Get all papers (with filtering)
- `GET /api/papers/:id` - Get single paper
- `POST /api/papers/upload` - Upload new paper (Admin only)
- `DELETE /api/papers/:id` - Delete paper (Admin only)
- `POST /api/papers/:id/download` - Track paper download

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/stats` - Get user statistics (Admin only)

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

\`\`\`
Authorization: Bearer <your-jwt-token>
\`\`\`

## 📁 Project Structure

\`\`\`
backend/
├── models/          # Database models
├── routes/          # API routes
├── middleware/      # Custom middleware
├── scripts/         # Utility scripts
├── uploads/         # File upload directory
├── .env            # Environment variables
├── server.js       # Main server file
└── package.json    # Dependencies
\`\`\`

## 🧪 Testing

\`\`\`bash
npm test
\`\`\`

## 🚀 Deployment

1. **Set environment variables**
2. **Build and start**
   \`\`\`bash
   npm start
   \`\`\`

## 📊 Default Users (After Seeding)

- **Admin**: `admin` / `admin123`
- **Student**: `CS001` / `password123`

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- CORS protection
- Input validation
- File type validation
- Helmet security headers

## 📝 License

MIT License
