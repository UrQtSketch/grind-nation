# ⚡ GRINDNATION - Next-Gen Popularity Delivery Management

A fullstack, cyberpunk-themed esports popularity distribution platform built with Next.js 15, React 19, Tailwind CSS, TypeScript, and atomic JSON persistence.

---

## 🚀 Key Features

1. **Cyberpunk Esports UI/UX**:
   - High-contrast obsidian & dark slate theme (`#090C12`) with neon green (`#00FF88`) & electric purple (`#A855F7`) ambient glows.
   - Polygonal cut-corner action buttons, CRT scanlines, and reactive micro-interactions.
   - Fully responsive for mobile, tablet, and desktop.

2. **Live Verified Stock & Rate System**:
   - Dynamic live stock ticker on the homepage (`/`) and API (`/api/stock`).
   - Instant market rate indicator (₹ / K) and order acceptance toggle (Online / Paused).
   - Auto-refreshes every 20 seconds.

3. **Intelligent Order Intake Flow (`/order`)**:
   - Customer contact selector: **Telegram**, **WhatsApp**, or **Email**.
   - Character UID, In-Game Name, Pop amount (K), Rate per K, and Target Start Time.
   - **Dynamic Price Calculator**: Computes `Pop × Rate` in real time.
   - **Live Scannable UPI QR Code**: Dynamically generates UPI QR code with prefilled amount and order reference for instant scan & pay via PhonePe, Google Pay, Paytm, or CRED.
   - One-click UPI ID copy.
   - Payment proof screenshot attachment with instant thumbnail preview and validation.

4. **Public Order Tracking System (`/track`)**:
   - Customers can track their order in real time using their **Order ID** (e.g. `GN-84920`) or their **Character UID**.
   - Visual 3-stage delivery stepper (`Order Received` -> `Transferring Pop` -> `Completed`).
   - Displays admin dispatch notes and direct WhatsApp/Telegram support links.

5. **Admin Command Console (`/admin`)**:
   - Protected admin route guard and secure JWT cookie session authentication.
   - **Metrics Strip**: Total Orders, Action Needed (Pending), Delivered Pop (K), Total Revenue (₹), Reserve Stock.
   - **Live Stock & Rate Controller**: Update available stock or rate per K with 1 click; instant reflect across public site.
   - **Emergency Switch**: Pause or resume order acceptance on the fly.
   - **Orders Management Table**: Filter by status (*All, Pending, Processing, Completed, Rejected*), search by UID/IGN/ID.
   - Change order statuses with instant dropdowns, add internal dispatch notes, and preview payment proof screenshots in full resolution.
   - **One-Click Export**: Export full order history to CSV/Excel.
   - **Configuration Drawer**: Update your UPI ID, Payee Name, Telegram handle, and WhatsApp number anytime without touching code.

---

## 🔐 Default Admin Credentials

- **Portal URL**: `http://localhost:3000/admin` (or `/admin/login`)
- **Email**: `admin@grindnation.shop`
- **Password**: `grindadmin2025`

*(You can customize the credentials anytime in `src/lib/db.ts` or through the admin settings).*

---

## 🛠️ Local Development & Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Start
```bash
npm run build
npm run start
```

---

## 🌐 1-Click Deployment Guide

You now own 100% of the code right in this folder. You do not need your friend's laptop at all.

### Option A: Deploy to Vercel (Recommended - Free & Instant)
1. Push this folder to your GitHub account:
   ```bash
   git init
   git add .
   git commit -m "Initial release of GrindNation Shop"
   git remote add origin https://github.com/<your-username>/grindnation-shop.git
   git branch -M main
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and log in.
3. Click **"Add New Project"** and select your `grindnation-shop` repository.
4. Add environment variable:
   - `JWT_SECRET`: Any random 32-character string.
5. Click **"Deploy"**. Vercel will automatically build and give you a live HTTPS domain in under 60 seconds!
6. In your domain registrar (GoDaddy, Namecheap, Hostinger, Cloudflare), point `www.grindnation.shop` to Vercel CNAME `cname.vercel-dns.com`.

### Option B: Deploy to Render / Railway
1. Push to GitHub as described above.
2. Go to [render.com](https://render.com) -> New Web Service.
3. Build Command: `npm install && npm run build`
4. Start Command: `npm run start`
5. Connect your custom domain `grindnation.shop`.

---

## 📁 Project Structure

```
├── data/
│   └── database.json          # Atomic data store (Orders, Stock, Admin)
├── src/
│   ├── app/
│   │   ├── admin/             # Admin Dashboard & Login pages
│   │   ├── api/               # REST API endpoints (Stock, Orders, Track, Auth, Stats)
│   │   ├── order/             # Customer Order Intake & Live UPI QR
│   │   ├── track/             # Customer Live Order Tracking
│   │   ├── globals.css        # Esports dark theme, glow effects & scanlines
│   │   ├── layout.tsx         # Global navigation & ambient glow layout
│   │   └── page.tsx           # Homepage & Live Stock Ticker
│   └── lib/
│       ├── auth.ts            # Admin JWT token sign/verify
│       ├── db.ts              # Data access layer & atomic file persistence
│       └── types.ts           # TypeScript interfaces & status types
├── package.json
└── tsconfig.json
```
