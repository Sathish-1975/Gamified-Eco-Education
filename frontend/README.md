# Canopy 🌳

> Grow your rank, not just your grade.

**🌍 Live Demo:** [https://gamified-eco-education-omega.vercel.app/](https://gamified-eco-education-omega.vercel.app/)

Canopy is a gamified environmental education platform designed for schools and colleges. It empowers students to form "Squads", complete real eco-missions, and track their impact through an engaging, game-like interface. 

This repository contains the complete Vanilla HTML/CSS/JS frontend and a fully integrated **Supabase backend**.

## 🌟 Key Features & Pages Built

* **Growth Rings (XP System):** Signature concentric tree-ring visual that dynamically fills up as students earn XP from completing missions. Replaces traditional progress bars.
* **Landing Page (`index.html`):** The introductory marketing page with sticky nav, hero animations, live impact metrics, and a filterable quest board.
* **Onboarding Flow (`onboarding.html`):** A multi-step setup flow for new students to pick avatars, select interests, join a squad, and accept their first quest with celebratory confetti animations.
* **Student Dashboard (`student-dashboard.html`):** The central hub for students, featuring subject mastery rings, a 14-day action streak calendar, and an active quest list.
* **Squad Hub (`squad-hub.html`):** The social center for a squad, featuring a shared co-op quest progress bar, full activity log, member roster, and a functional cheer wall/chat powered by Supabase Realtime.
* **Quest Detail (`quest-detail.html`):** Deep dive into a specific mission with an interactive drag-and-drop proof upload UI (backed by Supabase Storage).
* **Leaderboard (`leaderboard.html`):** Global/School rankings dynamically fetched from the database.
* **Trophy Case (`badges.html`):** A collection of action, streak, and event badges with distinct locked/unlocked states based on user XP.
* **Teacher Dashboard (`teacher-dashboard.html`):** An educator portal to review pending student submissions, track class-wide XP, and manage quests.
* **Authentication (`login.html`, `signup.html`):** Clean, split-screen UI flows for returning and new users, secured by Supabase Auth.
* **Global Notifications System:** A bell icon injected into the navigation bar of every page, featuring a scrollable dropdown, animated settings toggles, unread states, and live Toast pop-ups triggered by real-time database updates.

## 🛠️ Built With

* **HTML5:** Semantic structure across a multi-page setup.
* **CSS3 (`css/style.css`):** Centralized design tokens (Pine, Leaf, Amber, Coral), custom variables, Flexbox/Grid layouts, glassmorphism, and smooth transitions.
* **Vanilla JavaScript (`js/main.js` & `js/supabase-client.js`):** Modular logic handling Intersection Observers, UI state, and integration with the Supabase JS SDK.
* **Supabase (Backend):** 
  * PostgreSQL Database with Row Level Security (RLS)
  * Authentication (Email & Password)
  * Storage (for Quest Proofs)
  * Realtime (for Squad Chat)
  * Database Triggers (for automated XP calculation)
* **Fonts:** Baloo 2 (Headlines), Manrope (Body), and Space Mono (Numbers) via Google Fonts.

## 🚀 How to Run Locally

### 1. Run the Frontend
Since this is a vanilla frontend project, there are no complex build steps! 
1. Open your terminal in the `frontend` folder.
2. Run a local server (e.g., using `npx http-server` or Python):
   ```bash
   npx http-server -p 8080 -c-1
   ```
3. Open your web browser and navigate to [http://localhost:8080](http://localhost:8080)

### 2. Configure the Backend (Optional)
The project is currently connected to a live Supabase instance. If you want to host your own backend:
1. Refer to the `supabase-backend/BACKEND-SETUP.md` guide.
2. Run the `schema.sql` in your new Supabase project's SQL editor.
3. Update the `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `frontend/js/supabase-client.js`.

## 🌐 Deployment (Vercel)

This project can be easily deployed to Vercel since it is a static site.

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com/) and click **Add New** -> **Project**.
3. Import your GitHub repository.
4. In the "Configure Project" screen:
   - **Framework Preset**: Select `Other` (or leave as default).
   - **Root Directory**: Select `frontend`.
5. Click **Deploy**. Vercel will automatically host your static HTML/CSS/JS files!
