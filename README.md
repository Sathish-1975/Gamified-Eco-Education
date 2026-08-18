# Canopy 🌳

> Grow your rank, not just your grade.

**🌍 Live Demo:** [https://gamified-eco-education-omega.vercel.app/](https://gamified-eco-education-omega.vercel.app/)

Canopy is a gamified environmental education platform designed for schools and colleges. It empowers students to form "Squads", complete real eco-missions, and track their impact through an engaging, game-like interface. 

This repository contains the complete Vanilla HTML/CSS/JS frontend mockup for the platform.

## 🌟 Key Features & Pages Built

* **Growth Rings (XP System):** Signature concentric tree-ring visual that dynamically fills up as students earn XP from completing missions. Replaces traditional progress bars.
* **Landing Page (`index.html`):** The introductory marketing page with sticky nav, hero animations, live impact metrics, and a filterable quest board.
* **Onboarding Flow (`onboarding.html`):** A multi-step setup flow for new students to pick avatars, select interests, join a squad, and accept their first quest with celebratory confetti animations.
* **Student Dashboard (`student-dashboard.html`):** The central hub for students, featuring subject mastery rings, a 14-day action streak calendar, and an active quest list.
* **Squad Hub (`squad-hub.html`):** The social center for a squad, featuring a shared co-op quest progress bar, full activity log, member roster, and a functional mock cheer wall/chat.
* **Quest Detail (`quest-detail.html`):** Deep dive into a specific mission with an interactive drag-and-drop proof upload UI and mock submission states.
* **Leaderboard (`leaderboard.html`):** Global/School rankings with a tiered Top 3 podium and rank-change indicators.
* **Trophy Case (`badges.html`):** A collection of action, streak, and event badges with distinct locked/unlocked states.
* **Teacher Dashboard (`teacher-dashboard.html`):** An educator portal to review pending student submissions, track class-wide XP, and manage quests.
* **Authentication (`login.html`, `signup.html`):** Clean, split-screen UI flows for returning and new users.
* **Global Notifications System:** A bell icon injected into the navigation bar of every page, featuring a scrollable dropdown, animated settings toggles, unread states, and live Toast pop-ups triggered by actions (e.g., submitting a quest or posting a cheer).

## 🛠️ Built With

* **HTML5:** Semantic structure across a multi-page setup.
* **CSS3 (`css/style.css`):** Centralized design tokens (Pine, Leaf, Amber, Coral), custom variables, Flexbox/Grid layouts, glassmorphism, and smooth transitions.
* **Vanilla JavaScript (`js/main.js`):** Modular logic handling Intersection Observers for scroll reveals, dynamic SVG ring stroke-dashoffset animations, tab filtering, global notification injection, and mock state management via LocalStorage.
* **Fonts:** Baloo 2 (Headlines), Manrope (Body), and Space Mono (Numbers) via Google Fonts.

## 🚀 How to Run Locally

Since this is a static frontend project, there are no complex build steps! 

**Local HTTP Server (Recommended)**
Running a local server ensures that all shared assets (like CSS and JS) link correctly.
1. Open your terminal in the `frontend` folder.
2. If you have Python installed, run:
   ```bash
   python -m http.server 3000
   ```
3. Open your web browser and navigate to [http://localhost:3000](http://localhost:3000)

**Direct File Access**
Alternatively, you can navigate to the project directory and double-click `index.html` to open it directly in your browser.

## 🌐 Deployment (Vercel)

This project can be easily deployed to Vercel since it is a static site.

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com/) and click **Add New** -> **Project**.
3. Import your GitHub repository.
4. In the "Configure Project" screen:
   - **Framework Preset**: Select `Other` (or leave as default).
   - **Root Directory**: Select the directory containing your `index.html` (e.g., the root directory).
5. Click **Deploy**. Vercel will automatically host your static HTML/CSS/JS files!
