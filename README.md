# Repair Status Tracker Web

A lightweight, mobile-first web portal for repair shops so customers can scan the unique QR code on their paper receipt and follow their device repair progress from home:

- **Live Repair Status**: 7-stage progress tracker (`Received` -> `Diagnosing` -> `Waiting for Parts` -> `In Repair` -> `Quality Testing` -> `Ready for Pickup` -> `Delivered`).
- **Activity & Status Timeline**: Full timestamped log of every technician update and note.
- **Inspection & Repair Photos**: Intake and repair photos captured in the workshop, with tap-to-zoom lightbox preview.
- **Shop Branding**: Automatically displays the shop's own name, phone, and address from the synced store profile.
- **Privacy by Design**: Matches by combined `<StoreID>-<DeviceToken>` and excludes device PINs/passwords and internal shop cost fields.
- **Multilingual**: English, French, and Arabic (with RTL support).

## Push Safely to Public GitHub & Deploy on GitHub Pages

This repository contains **no database passwords, API keys, or secrets** (`.env` is gitignored).

1. Create a new GitHub repository and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial customer repair tracking web app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Add your database URL as an encrypted GitHub Actions secret (never commit it into code):
   - In GitHub: **Settings -> Secrets and variables -> Actions -> New repository secret**
   - Name: `VITE_NEON_DATABASE_URL`
   - Value: your **read-only** Neon Postgres connection string.
3. Enable GitHub Pages:
   - In GitHub: **Settings -> Pages -> Build and deployment -> Source**, select **GitHub Actions**.
4. Configure the single public link inside **EasyRepair Desktop -> Store Settings -> Profile -> Hosted Repair Tracker Web Link (Receipt QR)** (or set it as the default URL in desktop).

> **Security Tip:** Always use a **read-only** Postgres user (with `SELECT` permission only on `easyrepair_stores`, non-sensitive columns of `easyrepair_repair_tickets`, `easyrepair_repair_timeline`, and `easyrepair_repair_photos`) instead of your database owner/admin credentials, because Vite static sites inject `VITE_*` variables into the client bundle.

## Local Development

1. Copy `.env.example` to `.env` and fill in your `VITE_NEON_DATABASE_URL`.
2. Run:
   ```bash
   npm install
   npm run dev
   ```
