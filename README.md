# PYQ Portal — Previous Year Question Paper Portal

A full-stack web application where students can browse and download previous year question papers by department and year. Admins can upload and manage PDFs through a dedicated dashboard.

## Features

- **Student Portal** — Search and filter papers by department, year, and subject; download PDFs with one click
- **Admin Dashboard** — Upload new papers (PDF only), delete existing ones, track download counts
- **JWT Authentication** — Role-based access control (student / admin)
- **Secure File Handling** — Multer-based PDF upload with type and size validation (max 10MB)
- **Download Tracking** — Per-paper download counts and per-user download history

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios, Tailwind CSS |
| Backend | Node.js, Express, MongoDB (Mongoose) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| Security | Helmet, CORS, express-rate-limit |

## Project Structure

```
pyq-portal/
├── backend/          # Express API server
│   ├── models/       # Mongoose schemas (User, Paper)
│   ├── routes/       # API routes (auth, papers, users)
│   ├── middleware/   # Auth, upload, error handling
│   ├── scripts/      # Database seeder
│   ├── uploads/      # Uploaded PDF files (gitignored)
│   └── server.js     # Entry point
└── frontend/         # React application
    └── src/
        ├── pages/    # Login, Register, Dashboard, AdminDashboard
        ├── components/ # Navbar, PaperList
        └── utils/    # Auth helpers, Axios instance
```

## Getting Started

### Prerequisites
- Node.js v14+
- MongoDB Atlas account (or local MongoDB)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your MongoDB URI and JWT secret in .env
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app runs at `http://localhost:3000`, API at `http://localhost:5000`.

### Seed the Database (Optional)

```bash
cd backend
npm run seed
```

Default credentials after seeding:
- **Admin**: `admin` / `admin123`
- **Student**: `CS001` / `password123`

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Private | Current user |
| GET | `/api/papers` | Private | List papers (filterable) |
| POST | `/api/papers/upload` | Admin | Upload a PDF |
| DELETE | `/api/papers/:id` | Admin | Delete a paper |
| POST | `/api/papers/:id/download` | Private | Track download |
| GET | `/api/papers/stats/overview` | Admin | Usage statistics |

## Environment Variables

See `backend/.env.example` for all required variables. Never commit your `.env` file.

## License

MIT, see [LICENSE](LICENSE).
