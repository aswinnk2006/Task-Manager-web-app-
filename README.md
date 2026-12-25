# TaskFlow

A simple, responsive daily task manager built with HTML, CSS and JavaScript, deployed to GitHub Pages with GitHub Actions.

**Live demo:** https://aswinnk2006.github.io/taskflow/

## Features
- Add, complete and delete tasks
- Total, completed and pending task counts with a progress bar
- Tasks saved in the browser using LocalStorage
- Dark and light mode
- Works on desktop and mobile

## Tech Stack
- HTML, CSS, JavaScript
- Git and GitHub
- GitHub Actions (CI/CD)
- GitHub Pages (hosting)

## Project Structure
```
taskflow/
├── .github/workflows/ci-cd.yml
├── src/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

## Run Locally
```bash
git clone https://github.com/aswinnk2006/taskflow.git
cd taskflow
```
Then open `src/index.html` in your browser.

## CI/CD Pipeline
On every push to `main`:
1. **Test:** checks the JavaScript syntax and confirms the HTML and CSS files exist.
2. **Deploy:** publishes the `src/` folder to GitHub Pages if the checks pass.

## Author
**Aswin Kumar M**, [GitHub](https://github.com/aswinnk2006)