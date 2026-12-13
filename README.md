# A Plate of Hope

**A Pay It Forward meal platform for Jeejal Aman Public School, Bhittaibad.**

Donors can sponsor meals, people in need can request one anonymously, and participating restaurants can verify and serve them. The application also includes role-based dashboards, public transparency records, restaurant management, multilingual support, and a clearly labelled payment sandbox.

> [!IMPORTANT]
> This repository is a contest/demo application, not a production payment or meal-distribution system. SQLite data stored on serverless platforms is ephemeral. Payment credentials must be sandbox keys only, and real data should use a persistent database and reviewed payment integration before deployment.

---

## Features

- **Pay It Forward donations** - choose a restaurant and sponsor one or more meals.
- **Anonymous meal requests** - request 1–3 meals without storing a recipient name or phone number.
- **Three-level meal fulfilment** - donor, staff, and admin roles participate in the serving process.
- **Role-based dashboards**
  - `Donor` - donate, track meals, and receive notifications
  - `Staff` - serve meals linked to a restaurant
  - `Owner` - manage a restaurant's menu and staff
  - `Admin` - approve restaurants and oversee platform activity
- **Restaurant onboarding** - submit a join request; an admin verifies the restaurant before it becomes public.
- **Public transparency** - recent donations, served meals, monthly totals, and leaderboards.
- **Privacy controls** - donors can remain anonymous in public listings.
- **Multilingual interface** - English, Urdu, and Sindhi content support.
- **Sandbox checkout** - test wallet/card flows, OTP confirmation, failures, expiry, and cancellation without moving real money.
- **Email notifications** - optional welcome and meal-served emails through Gmail SMTP.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite 5 |
| Backend | Node.js, Express |
| Database | SQLite through Node.js `node:sqlite` |
| Authentication | JSON Web Tokens (JWT), bcrypt password hashing |
| Email | Nodemailer with Gmail SMTP |
| Payment demo | JazzCash/Easypaisa-labelled sandbox simulator |
| Hosting | Vercel serverless or Render web service |

---

## Project Structure

```text
pay_it_for_meal/
├── api/
│   └── index.js             # Vercel serverless Express entry point
├── backend/
│   ├── auth.js              # Password hashing and JWT middleware
│   ├── db.js                # SQLite schema, migrations, and seed data
│   ├── email.js             # Optional Gmail/Nodemailer notifications
│   ├── payments.js          # Sandbox and hosted-gateway helpers
│   ├── server.js            # Express application and API routes
│   ├── data/                # Local SQLite database directory
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Pages and API integration
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── public/
│   └── package.json
├── package.json             # Root project metadata
├── render.yaml              # Render Blueprint
└── vercel.json              # Unified Vercel build and API routing
```

---

## Requirements

- **Node.js 22 or newer** (the backend uses the built-in `node:sqlite` module)
- npm
- A modern browser

Node.js 22 or 24 is recommended.

---

## Local Development

### 1. Clone and install

```powershell
git clone https://github.com/SaifLatki/pay_it_for_meal.git
cd pay_it_for_meal
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure the backend

Create `backend/.env`:

```dotenv
NODE_ENV=development
PORT=5001
JWT_SECRET=replace-this-with-a-long-random-secret
PAYMENT_MODE=sandbox
MEAL_PRICE_PKR=250

# Optional: Gmail app password for welcome and meal-served emails
GMAIL_USER=
GMAIL_APP_PASSWORD=
EMAIL_FROM_NAME=A Plate of Hope

# Optional: sandbox merchant credentials
JAZZCASH_MERCHANT_ID=
JAZZCASH_PASSWORD=
JAZZCASH_INTEGRITY_SALT=
JAZZCASH_RETURN_URL=http://localhost:5001/api/payments/jazzcash/return

EASYPAISA_STORE_ID=
EASYPAISA_HASH_KEY=
EASYPAISA_ACCOUNT_NUMBER=
```

Keep real credentials out of Git. `.env` is ignored by the repository.

### 3. Start the backend

```powershell
cd backend
npm start
```

The API will be available at `http://localhost:5001/api`.

Health check:

```powershell
curl http://localhost:5001/api/health
```

### 4. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm run dev
```

Vite will print the local frontend URL, usually `http://localhost:5173`.

For a frontend that is running separately from the backend, set `VITE_API_URL` in `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5001/api
```

Restart Vite after changing environment variables.

### 5. Build the frontend

```powershell
cd frontend
npm run build
npm run preview
```

The production files are written to `frontend/dist`.

---

## Demo Accounts

The local database seeds demo data and these accounts on first startup:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@payitforward.school` | `Admin123!` |
| Restaurant owner | `owner@payitforward.school` | `Owner123!` |

Demo donor accounts use `Demo123!`.

> [!WARNING]
> Change or remove seeded credentials before any public deployment. These accounts are intentionally simple and are for local demonstrations only.

To reset local demo data, stop the backend and delete:

```text
backend/data/payitforward.db
```

Restart the backend to recreate the database and seed data. Back up anything important before resetting.

---

## API Overview

The Express server exposes REST endpoints below `/api`. Authentication uses a bearer JWT:

```http
Authorization: Bearer <token>
```

Representative endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API and payment-mode status |
| `GET` | `/api/stats` | Public meal totals |
| `GET` | `/api/restaurants` | Verified public restaurants |
| `POST` | `/api/requests` | Create an anonymous meal request |
| `POST` | `/api/auth/register` | Register a donor |
| `POST` | `/api/auth/login` | Login and receive a JWT |
| `POST` | `/api/donations` | Create a test-mode donation |
| `POST` | `/api/payments/initiate` | Start a sandbox payment |
| `POST` | `/api/payments/sandbox/authorize` | Authorize a sandbox payment |
| `POST` | `/api/payments/sandbox/confirm` | Confirm with the sandbox OTP |
| `POST` | `/api/serve` | Serve a meal (staff/admin) |
| `POST` | `/api/restaurants/request` | Request restaurant onboarding |
| `GET` | `/api/transparency` | Public recent activity |
| `GET` | `/api/leaderboard` | Public donor and restaurant rankings |

Most role-specific operations are protected by JWT and server-side role middleware.

---

## Payment Sandbox

The default payment mode is safe for demonstrations:

- **Test mode:** donations are recorded immediately as paid test donations.
- **Sandbox mode:** a donation remains pending until it is authorized and confirmed.
- No real wallet PIN, card secret, or payment is collected or processed.
- Test card: `4242 4242 4242 4242`
- Test wallet: any valid Pakistani `03XX-XXXXXXX` number
- Insufficient-balance simulation: wallet number ending in `0000`
- Declined-card simulation: `4000 0000 0000 0002`
- Sandbox OTPs expire after five minutes and expire after three incorrect attempts.

JazzCash and Easypaisa hosted-gateway helpers exist, but live readiness requires merchant credentials and full gateway verification. Do not enable live processing without an authorised merchant account and a complete server-side callback verification flow.

---

## Deploying to Vercel

The repository root is configured as a unified Vercel project. `vercel.json` builds `frontend` and rewrites `/api/*` to `api/index.js`.

1. Import the GitHub repository into Vercel.
2. Leave the root directory at the repository root.
3. Keep `vercel.json` as the project configuration.
4. Add production environment variables under **Project Settings → Environment Variables**, including:
   - `JWT_SECRET`
   - `PAYMENT_MODE=sandbox`
   - `MEAL_PRICE_PKR=250`
   - Optional SMTP and sandbox gateway variables
5. Deploy.

### Vercel storage limitation

On Vercel, `backend/db.js` stores SQLite in `/tmp/pifm-data`. That directory is:

- local to a serverless function instance
- not shared reliably across instances
- removed or replaced when an instance restarts

Use Vercel only for ephemeral demos. Add Turso, PostgreSQL, or another managed persistent database before storing real operational data.

---

## Deploying the Backend to Render

`render.yaml` defines a Render Blueprint for the Express service.

1. Open the Render dashboard and choose **New → Blueprint**.
2. Connect this GitHub repository.
3. Render reads `render.yaml` and deploys `backend`.
4. Add or rotate secrets in the Render dashboard:
   - `JWT_SECRET`
   - `GMAIL_USER`
   - `GMAIL_APP_PASSWORD`
   - Any sandbox merchant credentials
5. The backend health endpoint is `/api/stats`.

For a separately deployed frontend, set `VITE_API_URL` to the Render backend URL plus `/api`, rebuild the frontend, and redeploy it.

The SQLite file is local to the service. Render's free or ephemeral storage may not preserve it across deploys or restarts, so a managed database is required for persistent production use.

---

## Security and Privacy Notes

- Passwords are hashed with bcrypt.
- API access is protected with JWTs and role middleware.
- Public transparency output intentionally excludes recipient identities.
- Anonymous meal requests do not collect or store names, phone numbers, or email addresses.
- Photos are submitted as size-limited image data URLs.
- Never commit `.env`, app passwords, JWT secrets, or merchant credentials.
- Rotate any credential that has already been exposed.
- Change seeded demo passwords before public use.

---

## Database Reset

For a local demo reset:

```powershell
cd backend
Remove-Item -Force .\data\payitforward.db
npm start
```

The server recreates the schema and seeds fresh demo records.

---

## Troubleshooting

### `Cannot find module 'node:sqlite'`

Your Node.js runtime is too old. Install Node.js 22 or 24, then restart the backend.

### The frontend cannot reach the API

- Confirm the backend is listening on port `5001`.
- Open `http://localhost:5001/api/health`.
- If Vite is separate from the backend, set `VITE_API_URL=http://localhost:5001/api`.
- Restart Vite after changing `VITE_API_URL`.

### Email notifications are not sent

- Configure `GMAIL_USER` and a Gmail app password.
- Do not use your normal Gmail password.
- The application deliberately skips email failures instead of breaking registrations or meal serving.

### Payment remains pending

Complete the sandbox authorization and confirmation flow. For test mode, use `/api/donations` instead of the sandbox payment endpoints.

### Data is lost after serverless deployment

This is the SQLite/serverless storage limitation documented above. Use a persistent managed database.

---

## Project Status

This project demonstrates a complete local contest/demo workflow. Before production use, replace SQLite with a managed database, rotate all secrets, add real gateway and callback compliance, review data-retention rules, and complete security and payment testing.