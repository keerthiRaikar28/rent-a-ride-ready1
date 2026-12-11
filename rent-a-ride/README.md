# Rent a Ride (MERN)

Roles: **User**, **Vendor**, **Admin**.

## Run (3 commands, from this folder)
```bash
npm run setup     # installs server, client and root packages (once)
npm run seed      # loads demo users and vehicles (once)
npm run dev       # starts API (port 5000) and website (port 5173)
```
Open http://localhost:5173

## Demo logins
| Role | Email | Password |
|---|---|---|
| Admin | admin@rentaride.com | admin123 |
| Vendor (approved) | vendor@rentaride.com | vendor123 |
| Vendor (pending) | newvendor@rentaride.com | vendor123 |
| User | user@rentaride.com | user123 |

## Before you start
- Node.js 18+ is required.
- In MongoDB Atlas: Network Access -> allow 0.0.0.0/0, and Database Access -> user must exist.
- Settings are in `server/.env` and `client/.env`. Change your database password in Atlas, then update `MONGO_URI`.
- Emails: fill SMTP_* in `server/.env`; otherwise they print in the server console.
