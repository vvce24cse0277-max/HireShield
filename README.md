# HireShield – Smart Job & Internship Fraud Detection Platform

> **"Your Career Deserves Genuine Opportunities."**

HireShield is a full-stack MERN (MongoDB, Express.js, React, Node.js) cybersecurity and career-safety web application that enables students to evaluate job and internship opportunities using an explainable rule-based risk assessment engine, inspect recruiter emails and application URLs safely, cross-reference an admin-verified Company Trust Database, detect duplicate scam templates, download PDF reports, and submit community warnings.

> **Important Principle:** HireShield's automated risk scoring (0–100) highlights warning indicators and verification gaps; it **never** claims that heuristic scoring alone conclusively proves fraud. Confirmed fraud labels are applied only after administrative review.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, Context API
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `multer`, `pdfkit`, `nodemailer`, `validator`, `dotenv`
- **Database:** MongoDB

---

## Project Folder Structure

```text
FSD_OEE/
├── client/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── public/
│   │   │   └── student/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   │   ├── createAdmin.js
│   │   └── seed.js
│   ├── services/
│   │   ├── companyVerifier.js
│   │   ├── duplicateDetector.js
│   │   ├── emailAnalyzer.js
│   │   ├── keywordAnalyzer.js
│   │   ├── notificationService.js
│   │   ├── pdfService.js
│   │   ├── riskEngine.js
│   │   ├── salaryAnalyzer.js
│   │   └── urlAnalyzer.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── riskRules.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── API_DOCUMENTATION.md
└── README.md
```

---

## Environment Variables

### `server/.env` (copy from `server/.env.example`)
- `PORT` (default `5000`)
- `NODE_ENV` (`development` or `production`)
- `MONGO_URI` (e.g., `mongodb://127.0.0.1:27017/hireshield`)
- `JWT_SECRET` (strong random secret string)
- `JWT_EXPIRES_IN` (e.g., `7d`)
- `CLIENT_URL` (e.g., `http://localhost:5173`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(optional; if omitted, HireShield uses in-app notifications as the primary fallback)*
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` *(used by `scripts/createAdmin.js` and `scripts/seed.js`)*

### `client/.env` (copy from `client/.env.example`)
- `VITE_API_URL=http://localhost:5000/api`

---

## Installation & Setup

1. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```
2. **Install frontend dependencies:**
   ```bash
   cd ../client
   npm install
   ```
3. **Configure environment files:**
   - Copy `server/.env.example` to `server/.env` and update `MONGO_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env`.
4. **Ensure MongoDB is running** on `127.0.0.1:27017` (or your configured `MONGO_URI`).
5. **Seed sample companies, jobs, analyses, reports, and dev accounts:**
   ```bash
   cd server
   npm run seed
   ```
   To create or promote an initial admin account without clearing data:
   ```bash
   cd server
   npm run create-admin
   ```

---

## Running the Application

Start backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — React Frontend (http://localhost:5173)
cd client
npm run dev
```

---

## Seeded Development Credentials

> Created by `server/scripts/seed.js` for local testing and demonstration.

- **Admin Account:** `admin@hireshield.edu` / `Admin@HireShield2026`
- **Student Account 1:** `student@hireshield.edu` / `Student@123`
- **Student Account 2:** `priya@hireshield.edu` / `Student@123`

---

## Technical Limitations & Security Notes

- **Local Heuristic URL & Email Checks:** To prevent SSRF and unsafe external execution, HireShield parses and evaluates URLs and email addresses locally without fetching user-submitted links or running external MX/SMTP lookups. HTTPS alone is never treated as proof of legitimacy.
- **Role-Based Access Control:** All `/api/admin/*` endpoints enforce both valid JWT verification (`protect`) and `requireAdmin`.
- **Evidence Uploads:** Optional report evidence files are restricted to `.png`, `.jpg`, `.jpeg`, `.webp`, and `.pdf` up to 5 MB with randomized filenames.
