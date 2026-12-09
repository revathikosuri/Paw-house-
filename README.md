# PawHome (React + Express + MongoDB)

Pet adoption platform converted from static HTML/localStorage to a MERN app.

```
pawhome/
├── client/   React (Vite) + react-router
└── server/   Express + Mongoose + cookie sessions
```

## Run it

1. Start MongoDB locally, or create a free MongoDB Atlas cluster and copy its connection string.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Configure the server:
   ```bash
   cp server/.env.example server/.env   # then edit MONGO_URI and SESSION_SECRET
   ```
4. Start both (two terminals):
   ```bash
   npm run dev:server    # http://localhost:5000
   npm run dev:client    # http://localhost:5173
   ```

On first start the server seeds the admin account (`admin@pawhome.com` / `admin123`) and the 6 demo pets.
Change the admin password for any real deployment.

## What changed from the original

| Original (localStorage)        | Now                                              |
|--------------------------------|--------------------------------------------------|
| `DB.get/set('users')`          | `User` collection, bcrypt-hashed passwords       |
| `DB.get/set('session')`        | server session (httpOnly cookie) + `/api/auth/me` |
| `pets`, `applications`, `messages` | `Pet`, `Application`, `Message` collections  |
| `guard('admin')` in the browser | `ProtectedRoute` **and** server-side role checks |
| 2s re-read of storage for chat | 2s polling of `/api/messages`                    |
| 6 HTML pages + 5 JS files      | React pages/components, same CSS                 |

Business rules are now enforced on the server: only admins can add/delete pets and decide applications,
approval requires background check = Passed (and marks the pet Adopted), duplicate pending applications are blocked,
and adopters can only read their own applications and chat thread.

## API

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/login` | public |
| POST | `/api/auth/logout` | logged in |
| GET | `/api/auth/me` | logged in |
| GET | `/api/pets?q=&type=`, `/api/pets/:id` | public |
| POST / PATCH `/:id/status` / DELETE | `/api/pets` | admin |
| GET | `/api/applications` | own (user) / all (admin) |
| POST | `/api/applications` | user |
| PATCH | `/api/applications/:id/background`, `/decision` | admin |
| GET / POST | `/api/messages` | own thread (user) / all (admin) |

## Production

`npm run build --prefix client`, host `client/dist` anywhere, and set `VITE_API_URL` at build time
to your API's URL plus `/api`. Set `CLIENT_ORIGIN` on the server to the site's URL.
