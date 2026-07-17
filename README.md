# Educellent Backend (EDGES API)

REST API for the Educellent admin portal, blogs/events CMS, and lead capture forms.

## Quick start

```bash
cd educellentbackend
cp .env.example .env
npm install
npm run dev
```

Server runs at **http://localhost:4000**

Default admin credentials (change in `.env`):

- Username: `admin`
- Password: `admin123`

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | — | Health check |
| POST | `/api/auth/login` | — | Admin sign-in → `{ token, expiresAt }` |
| GET | `/api/public/content` | — | Public blogs, events, announcements |
| POST | `/api/public/inquiries` | — | Submit contact / lead form |
| GET | `/api/admin/dashboard` | Bearer | Full CMS store |
| PUT | `/api/admin/blogs` | Bearer | Replace blogs list |
| PUT | `/api/admin/events` | Bearer | Replace events list |
| PUT | `/api/admin/announcements` | Bearer | Replace announcements |
| PUT | `/api/admin/submissions` | Bearer | Replace form submissions |

### Auth header

```
Authorization: Bearer <token>
```

## Connect frontend

In `edu-leap-global/.env`:

```
EDGES_API_URL=http://localhost:4000
```

Run both projects:

```bash
# Terminal 1
cd educellentbackend && npm run dev

# Terminal 2
cd edu-leap-global && npm run dev
```

## Data storage (MongoDB Atlas)

CMS data is stored in MongoDB collections:

- `blogs`
- `events`
- `announcements`
- `submissions`

Set in `.env`:

```
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.hcnum2z.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=db
```

Default seed content is inserted automatically when the database is empty.
