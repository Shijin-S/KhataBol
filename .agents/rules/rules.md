# KhataBol Workspace & Git Automation Rules

## 1. Mandatory Git Commit & Push Workflow
- Remote Repository: `https://github.com/Shijin-S/KhataBol.git` (branch: `main`).
- After completing **each logical code change, feature module, or build phase**, automatically stage, commit, and push your changes without waiting to be asked.
- Before every `git add`:
  1. Verify `.gitignore` excludes `node_modules/`, `client/node_modules/`, `client/dist/`, `dist/`, `.env`, `data/khata.json`, and `*.log`.
  2. Never stage or commit `.env` or any real API keys. Always keep `.env.example` and `data/seed.json` tracked.
- Use clean Conventional Commit messages (`feat:`, `fix:`, `chore:`, `docs:`) describing the exact change, then run:
  ```bash
  git add .
  git commit -m "<type>: <concise summary of changes>"
  git push -u origin main
  ```
