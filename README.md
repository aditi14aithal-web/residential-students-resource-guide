# BMSCE — Residential Students Resource Guide

A responsive hostel management frontend for BMS College of Engineering in Bangalore, built with React, TypeScript, Vite, Tailwind CSS, React Router, and Lucide icons. Shared application data is persisted by the Express backend in `backend/data/state.json`.

## Run locally

```sh
npm install
npm run seed --prefix backend
npm run dev
```

The frontend runs on `http://localhost:5173`. Vite proxies `/api` requests to the backend on `http://localhost:5001`. The production build can also be served directly by the backend after `npm run build`.

## Demo accounts

Choose a role on the sign-in screen. The email is prefilled; any password with at least four characters works.

| Role | Demo email | Workspace |
| --- | --- | --- |
| Student | `student@bmsce.ac.in` | BMS Residential Hostel |
| Warden | `warden@bmsce.ac.in` | BMS Residential Hostel |
| Admin | `admin@bmsce.ac.in` | All hostels |

## Frontend access boundaries

Route access is checked in `src/components/RoleRoute.tsx`, in addition to role-specific navigation. Demo account selection and all data storage are client-side only. These checks are for frontend behavior and are **not security controls**: a production backend must independently authenticate users and authorize every API request and data operation by role and hostel.

## Project structure

- `src/components/` — shared navigation, role guards, and status indicators
- `src/context/HostelContext.tsx` — demo authentication and shared, persistent state
- `src/data/mockData.ts` — realistic sample users, requests, notices, events, and menus
- `src/pages/` — sign-in and role-aware workspace pages
- `src/types.ts` — shared application data types
- `src/styles.css` — responsive visual system and Tailwind entry point

Use the sidebar profile control to sign out. UI changes are saved to the backend database; browser `localStorage` is retained only for the active login session and cached state.
