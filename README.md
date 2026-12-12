# BookNook Server

**Live Server URL:** https://book-nook-server-webher0.vercel.app

Backend API for **BookNook**, built with Node.js, Express.js (JavaScript), and MongoDB. It handles book listings, borrowing and returning books, copy counts, and token verification.

## Key Features

- **Protected Routes with JWT:** Verifies user tokens using `jose` and BetterAuth JWKS before allowing private actions.
- **Book CRUD APIs:** Add, read, update, and delete books from MongoDB, including latest books with `limit`.
- **Borrow & Return System:** Lets users borrow available books, blocks duplicate borrows of the same book, and shows a user's borrowed list.
- **Copy Count Management:** Automatically decreases `totalCopies` by `1` on borrow and increases it by `1` on return using `$inc`.
- **Deployed on Vercel:** Configured with `vercel.json`, `cors`, and environment variables for serverless hosting.

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js (JavaScript)
- **Database:** MongoDB
- **Auth Token Check:** `jose` (BetterAuth JWKS)
- **Other Packages:** `cors`, `dotenv`

## API Routes

- `GET /` — Check if server is running
- `GET /books` — Get all books (supports `?limit=`)
- `GET /books/:id` — Get one book by ID
- `POST /books` — Add a new book
- `PATCH /books/:id` — Update a book
- `DELETE /books/:id` — Delete a book
- `POST /borrows` — Borrow a book
- `GET /borrows` — Get logged-in user's borrowed books
- `DELETE /borrows/:id` — Return a book