# Movie Mania

A full-stack movie recommendation web app built with **React**, **Node.js**, **Express**, and **MongoDB Atlas**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| Validation | express-validator |
| File Upload | Multer |
| Movie Data | TMDB API |
| Logging | Morgan, custom logger |
| Linting | ESLint |

---

## Features

- 🎬 Browse and search 779 movies fetched from TMDB
- 🔐 Register and login with JWT authentication
- 🎯 Filter movies by genre, era, and minimum rating
- ❤️ Like movies and view your personal watchlist
- 🃏 Smart card swiper — like or skip movies one by one
- 👑 Role-based access — admin can create/update/delete movies
- 📁 Poster upload via Multer (admin only)
- 📊 Genre stats and top-rated aggregation endpoints

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- TMDB API key (for importing movies)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/your-username/movie-mania.git
cd movie-mania

# 2. Install backend dependencies
npm install

# 3. Install frontend dependencies
cd client
npm install
cd ..

# 4. Create .env file
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, TMDB_API_KEY

# 5. Import movies from TMDB
npm run import-tmdb

# 6. Start backend (port 5000)
npm run dev

# 7. Start frontend (port 3000) — in a new terminal
cd client
npm run dev
```

Open **http://localhost:3000**

---

## Environment Variables

Create a `.env` file in the root:

```
PORT=5000
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/moviemania
TMDB_API_KEY=your_tmdb_key_here
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start backend with nodemon |
| `npm run start` | Start backend in production |
| `npm run lint` | Run ESLint |
| `npm run import-tmdb` | Import movies from TMDB into MongoDB |
| `npm run seed` | Seed with sample movies |
| `cd client && npm run dev` | Start React frontend |
| `cd client && npm run build` | Build React for production |

---

## Project Structure

```
movie-mania/
│
├── client/                        # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js             # Proxy /api → localhost:5000
│   ├── package.json
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Router + AuthProvider
│       ├── index.css              # Global styles
│       ├── api/
│       │   └── axios.js           # Axios instance + interceptors
│       ├── context/
│       │   ├── AuthContext.jsx    # useReducer + JWT storage
│       │   └── WatchlistContext.jsx # Liked movies state
│       ├── hooks/
│       │   └── useMovies.js       # Custom hook for fetching movies
│       ├── components/
│       │   ├── Topbar.jsx         # Navigation bar
│       │   ├── MovieCard.jsx      # Reusable movie card + like button
│       │   ├── SwiperSection.jsx  # Card swiper component
│       │   └── ProtectedRoute.jsx # Route guard
│       └── pages/
│           ├── Landing.jsx        # Home / landing page
│           ├── Login.jsx          # Login + register
│           ├── Movies.jsx         # Browse + filter movies
│           └── Likes.jsx          # Liked / watchlist page
│
├── src/                           # Express backend
│   ├── app.js                     # Express setup + middleware stack
│   ├── seed.js                    # Sample data seeder
│   ├── importTmdb.js              # TMDB movie importer
│   ├── config/
│   │   └── db.js                  # Mongoose connection
│   ├── data/
│   │   ├── movies.js              # In-memory movie store (fallback)
│   │   └── users.js               # In-memory user store (fallback)
│   ├── middleware/
│   │   ├── authenticate.js        # JWT auth middleware
│   │   ├── authorize.js           # Role-based access control
│   │   ├── errorHandler.js        # Global error handler
│   │   ├── notFound.js            # 404 handler
│   │   ├── requestLogger.js       # Custom request logger
│   │   └── validate.js            # express-validator runner
│   ├── models/
│   │   ├── Movie.js               # Mongoose Movie schema + statics
│   │   └── User.js                # Mongoose User schema + hooks
│   ├── routes/
│   │   ├── auth.js                # POST /api/auth/register|login|logout
│   │   ├── movies.js              # GET|POST|PUT|PATCH|DELETE /api/movies
│   │   ├── users.js               # GET|PATCH /api/users
│   │   └── upload.js              # POST /api/upload/poster
│   └── utils/
│       ├── AppError.js            # Custom error class
│       ├── jwt.js                 # Token sign + verify
│       └── logger.js              # Colour-coded console logger
│
├── uploads/                       # Uploaded poster images (runtime)
├── server.js                      # Entry point
├── package.json
├── .env.example
├── .eslintrc.json
└── README.md
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in, returns JWT |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Get current user |

### Movies
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/movies` | List with filter/search/pagination |
| GET | `/api/movies/stats` | Genre aggregation stats |
| GET | `/api/movies/top` | Top-rated movies |
| GET | `/api/movies/:id` | Single movie |
| POST | `/api/movies` | Create (admin) |
| PUT | `/api/movies/:id` | Full replace (admin) |
| PATCH | `/api/movies/:id` | Partial update (admin) |
| DELETE | `/api/movies/:id` | Delete (admin) |
| POST | `/api/movies/:id/reviews` | Add review |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List all users (admin) |
| GET | `/api/users/:id` | Get user + watchlist |
| PATCH | `/api/users/:id/watchlist` | Add/remove liked movie |

### Upload
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload/poster` | Upload poster image (admin) |

---

## License

MIT
