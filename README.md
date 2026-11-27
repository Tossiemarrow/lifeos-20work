# LIFEOS — Personal Life Dashboard

A beginner-friendly portfolio project built with HTML, CSS and vanilla JavaScript.

## Features in this starter
- Premium dark landing page
- Responsive dashboard layout
- Add and delete tasks
- Mark tasks complete/incomplete
- Set task priorities
- Daily habit check-ins
- Overview statistics and progress
- Dark/light theme toggle
- LocalStorage persistence (data stays in the same browser)

## Run on Windows 11 with VS Code
1. Extract `lifeos-starter.zip`.
2. Open the extracted `lifeos-starter` folder in Visual Studio Code.
3. Install the **Live Server** extension (by Ritwick Dey), if you do not already have it.
4. In VS Code, right-click `index.html` and choose **Open with Live Server**.
5. Click **Open dashboard** to use the interactive dashboard.

You can also open `index.html` directly in a browser, but Live Server is more convenient while developing.

## Project structure
```text
lifeos-starter/
├── index.html
├── dashboard.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   └── dashboard.js
└── README.md
```

## Important learning notes
- HTML provides semantic page structure.
- CSS controls layout, responsive behavior, colors and visual styling.
- JavaScript handles task and habit interactions.
- LocalStorage saves this demo's data in the current browser.
- This is a front-end prototype. It does not yet have real user accounts, cloud synchronization, or a secure multi-user database.

## Suggested next improvements
1. Add custom habit creation and deletion.
2. Add task due dates and filters.
3. Build a calendar view.
4. Add notes and an expense tracker.
5. Add data export/import.
6. Later, add a backend and authentication if the project needs multiple users.

## Local profiles (no login)

This version includes a profile selector instead of email/password authentication.

1. Open `dashboard.html` through Live Server.
2. Create a profile by entering a name, or choose an existing profile.
3. Each profile has its own tasks and habits, stored separately in this browser.
4. Use the switch icon beside the profile in the sidebar (or the avatar in the top bar) to change profiles.

**Important limitations:** These are local browser profiles, not secure online accounts. There is no password protection, cloud sync, or cross-device access. Anyone using the same browser can switch into a profile. Clearing browser site data can erase profiles and their data. This is suitable for a shared-device prototype, not private multi-user production accounts.

## Latest LIFEOS modules

This version adds the following profile-specific modules to the dashboard:

- **Smart calendar:** create events with a date, optional time, location and details; events are sorted chronologically.
- **Personal notes:** create and delete titled notes with multiline content.
- **Money manager:** record income and expenses, choose a category and date, and view income, expenses and balance totals. The display currency is currently USD.
- **Mood & journal:** save a daily mood and written reflection, then review or delete saved entries.
- **Profile appearance:** each local profile has its own uploaded profile picture, accent colour and dark/light appearance preference.
- **Time-based welcome:** the dashboard greeting changes between morning, afternoon and evening.

All of this information is stored in the current browser's LocalStorage under the selected profile. It is not synced to other devices or protected from other people using the same browser. Export/backup and cloud accounts can be added in a later version.

To use the new modules, open `dashboard.html` through Live Server and choose Calendar, Notes, Money manager or Mood & journal from the left navigation.
