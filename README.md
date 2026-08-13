# Canopy 🌳

> Grow your rank, not just your grade.

Canopy is a gamified environmental education platform frontend designed for schools and colleges. It empowers students to form "Squads", complete real eco-missions, and track their impact through an engaging, game-like interface.

## 🌟 Key Features

* **Growth Rings (XP System):** Signature concentric tree-ring visual that dynamically fills up as students earn XP from completing missions. Replaces traditional progress bars.
* **Filterable Quest Board:** Browse active environmental missions across categories like Waste, Energy, and Biodiversity.
* **Teacher Dashboard Mockup:** A glimpse into how educators can approve quests, track school-wide impact, and view leaderboards.
* **Live Impact Metrics:** Animated counters showing collective real-world impact (Trees planted, CO₂ offset, Water saved).
* **Responsive Design:** Fully responsive layout, adapting beautifully from large desktop monitors down to 375px mobile screens.

## 🛠️ Built With

* **HTML5:** Semantic structure.
* **CSS3:** Custom variables, Flexbox/Grid layouts, and CSS animations.
* **Vanilla JavaScript:** Intersection Observers for scroll reveals, dynamic SVG ring animations, and tab filtering.
* **Fonts:** Baloo 2 (Headlines), Manrope (Body), and Space Mono (Numbers) via Google Fonts.

## 🚀 How to Run Locally

Since this is a static frontend project, there are no complex build steps! 

**Option 1: Direct File Access (Easiest)**
1. Navigate to the project directory.
2. Double-click the `canopy_landing.html` file to open it directly in your default web browser.

**Option 2: Local HTTP Server (For Testing)**
If you prefer running it over a local server:
1. Open your terminal in the repository folder.
2. If you have Python installed, run:
   ```bash
   python -m http.server 8080
   ```
3. Open your browser and navigate to `http://localhost:8080/canopy_landing.html`
