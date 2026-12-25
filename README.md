# TaskFlow

A personal task and notes manager built with React, Vite and Tailwind CSS v4, deployed to GitHub Pages using GitHub Actions.

**Live demo:** https://aswinnk2006.github.io/Task-Manager-web-app-/

## Features
- Demo login (no real authentication)
- Add, edit and delete tasks
- Task steps: Started, In progress, Completed
- Priorities, due dates and overdue indicator
- Progress summary, filters and search
- Notes with date and time
- Four themes
- JSON import and export
- Data saved in the browser (LocalStorage)

## Tech Stack
React, Vite, Tailwind CSS, GitHub Actions, GitHub Pages

## Run Locally
Requires Node.js 24.

    git clone https://github.com/aswinnk2006/Task-Manager-web-app-.git
    cd Task-Manager-web-app-
    npm ci
    npm run dev

## CI/CD Pipeline
On every push to `main`:
1. Install dependencies with `npm ci`
2. Build with `npm run build`
3. Deploy the `dist` folder to GitHub Pages

## Author
**Aswin Kumar M**, [GitHub](https://github.com/aswinnk2006)
