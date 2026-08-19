# Supabase Backend Setup Guide for Canopy

This guide will walk you through setting up your Supabase project, running the schema, configuring storage, and wiring it up to the existing Canopy frontend.

## Step 1: Create the Supabase Project
1. Go to [database.new](https://database.new) and create a new project.
2. Once provisioned, go to **Project Settings -> API**.
3. Copy your **Project URL** and **anon public key**.
4. Open the file `js/supabase-client.js` in your project and replace `YOUR_SUPABASE_URL_HERE` and `YOUR_SUPABASE_ANON_KEY_HERE` at the top of the file with these copied values.

## Step 2: Run the Schema
1. In the Supabase Dashboard, click on **SQL Editor** in the left sidebar.
2. Click **New Query**.
3. Open `schema.sql` from your project folder, copy all of the text, and paste it into the Supabase SQL Editor.
4. Click **Run**. This will create all your tables, configure Row Level Security (RLS), create the triggers for XP calculation, configure your Storage bucket, and insert the starter badges.

## Step 3: Configure Auth
1. Go to **Authentication -> Providers** in Supabase.
2. Ensure **Email** is enabled.
3. For ease of testing, you may want to disable "Confirm email" under **Authentication -> Providers -> Email** so you can log in immediately after signing up without checking an inbox.

## Step 4: Include the JS Client in HTML
To make this work, every HTML page needs the Supabase CDN and the new client file added right before the `</body>` tag (and *before* your `js/main.js`):

```html
<!-- Add these to the bottom of every HTML page -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-client.js"></script>
<script src="js/main.js"></script>
```

## Step 5: Wiring it up in `main.js`
Right now, `main.js` relies on `localStorage` to mock data. You will now replace those mock calls with the new helpers from `CanopyAuth`, `CanopyQuests`, etc.

Here is the mapping of what needs to change on each page:

| Page / Feature | Old Mock Method | New Supabase Method |
| --- | --- | --- |
| **Login/Signup** | Mock storing username in `localStorage` | `await CanopyAuth.login(email, pwd)` <br> `await CanopyAuth.signUp(...)` |
| **Dashboard (Student)** | Reading local arrays | `await CanopyQuests.getActiveForStudent()` <br> `await CanopyProfile.getSubjectBreakdown()` |
| **Explore Quests** | Hardcoded `quests` array | `await CanopyQuests.getAll()` <br> `await CanopyQuests.accept(questId)` |
| **Quest Detail** | Mock toast / timeout | `await CanopyQuests.submitProof(id, file, note)` |
| **Leaderboard** | Static array | `await CanopyLeaderboard.getStudents()` <br> `await CanopyLeaderboard.getSquads()` |
| **Squad Hub** | Static message array | `await CanopySquads.getMessages(id)` <br> `CanopySquads.subscribeToMessages(...)` |
| **Badges** | Static list | `await CanopyBadges.getAll()` <br> `await CanopyBadges.getUnlockedForStudent()` |
| **Teacher Dashboard** | Static pending list | `await CanopyQuests.getPendingApprovals()` <br> `await CanopyQuests.review(...)` |

### Example: Wiring up Login
In `main.js`, your login form listener will change from this:
```javascript
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    localStorage.setItem('canopy_user', 'true');
    window.location.href = 'student-dashboard.html';
});
```

To this:
```javascript
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const data = await CanopyAuth.login(email, password);
        
        // Check role to redirect
        const profile = await CanopyAuth.getCurrentProfile();
        if (profile.role === 'teacher') window.location.href = 'teacher-dashboard.html';
        else window.location.href = 'student-dashboard.html';
    } catch (err) {
        showErrorToast(err.message);
    }
});
```
