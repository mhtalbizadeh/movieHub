# MovieHub

MovieHub is a full-stack movie rating and discovery web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **SQL Server**.

It is designed as a university-level project inspired by simplified MovieLens/Letterboxd flows.

## Features

- Modern dark UI with responsive layout
- Home hero section, featured movies, popular movies
- Movie browsing with search, genre filter, year filter, and sorting
- Movie details page with:
  - metadata, genres, cast
  - average rating and user rating stars
  - review list and add review form
  - add to watchlist
  - similar movies (shared genres)
- Watchlist page
- Login and register UI pages (ready for future auth)
- Admin dashboard with platform stats
- Admin movie management (create, edit, delete)
- REST-style API routes with validation
- Prisma schema for SQL Server with proper relations and unique constraints
- Seed script with realistic sample data
- Fallback read-only dataset for browse pages when DB is not connected yet

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQL Server
- Zod validation

## 1) Install Dependencies

```bash
npm install
```

## 2) Configure Database Connection String

Create `.env` from `.env.example` and put your SQL Server connection string:

```env
DATABASE_URL="sqlserver://localhost:1433;database=MovieHub;user=sa;password=YOUR_PASSWORD;trustServerCertificate=true"
```

## 3) Create SQL Server Database

Create a database named `MovieHub` in SQL Server (via SSMS or SQL command):

```sql
CREATE DATABASE MovieHub;
```

## 4) Generate Prisma Client

```bash
npm run prisma:generate
```

## 5) Run Prisma Migration

```bash
npx prisma migrate dev --name init
```

## 6) Seed the Database

```bash
npm run prisma:seed
```

Seed includes:

- 10+ movies
- 5+ genres
- 10+ actors
- movie-genre and movie-actor relations
- 1 admin user + 2 normal users
- sample ratings and reviews

## 7) Run Development Server

```bash
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

## Demo Seed Accounts

- Admin: `admin@moviehub.local` / `Admin@123`
- User: `sara@moviehub.local` / `User@123`
- User: `michael@moviehub.local` / `User@123`

> Authentication backend is intentionally lightweight for this version; login/register pages are UI-ready.

## Main API Routes

- `GET /api/movies`
- `POST /api/movies`
- `GET /api/movies/[id]`
- `PUT /api/movies/[id]`
- `DELETE /api/movies/[id]`
- `GET /api/genres`
- `POST /api/ratings`
- `POST /api/reviews`
- `GET /api/watchlist`
- `POST /api/watchlist`
- `DELETE /api/watchlist`

## Notes

- Migrations are **not** run automatically.
- You can generate and review code before connecting a live database.
- Once SQL Server is configured, run migration + seed commands to enable full CRUD persistence.

