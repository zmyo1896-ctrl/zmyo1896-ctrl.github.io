# NEXORA CLASSLINK

A lightweight classroom launchpad for primary school ICT students. Learners choose **Primary 1**, **Primary 2**, or **Primary 3**, then open colorful activity cards instead of searching for sites one by one.

## Included in the MVP

- Responsive HTML5/CSS3/vanilla JavaScript interface for laptops and tablets.
- Scratch card opening [scratch.mit.edu](https://scratch.mit.edu/) in a new browser tab.
- Built-in **Type Sprint** typing practice activity.
- Built-in **Draw Studio** drawing canvas.
- Built-in Code.org card opening in a new browser tab.
- Teacher panel protected by a local browser password.
- Teacher controls to configure the classroom name, change the local password, add/edit/remove apps, and assign apps to groups.
- Browser `localStorage` persistence; no database, student accounts, tracking, messaging, hidden surveillance, or paid APIs.
- No frontend dependencies and no build step.

## Run in a Linux Node.js sandbox

Node.js 16+ is sufficient. From the project folder:

```bash
npm start
```

Then open `http://localhost:3000` in a browser. To use another port:

```bash
PORT=8080 npm start
```

The server binds to `0.0.0.0`, so it can also be reached through an appropriate sandbox port-forwarding URL.

## Teacher panel

Open **Teacher panel** in the top-right corner. The starter password is:

```text
teacher123
```

Change it immediately in **Classroom settings**. Settings are intentionally stored only in the browser used for the classroom device. This password is a convenience gate for the MVP, not a secure identity or authentication system; do not store sensitive information in this app.

## GitHub Pages deployment

This project is a static site, so it can be published directly from GitHub Pages.

### Option A: GitHub Actions (recommended)

1. Create a new GitHub repository named `nexora-classlink`.
2. Copy the contents of this folder into the repository root and push to the default branch.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **GitHub Actions**.
5. Create a workflow using GitHub's static site deployment starter, or add `.github/workflows/pages.yml` with the following contents:

```yaml
name: Deploy static site to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Configure Pages
        uses: actions/configure-pages@v5
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

6. The site will be available at `https://YOUR-USERNAME.github.io/nexora-classlink/` after the workflow finishes.

### Option B: Deploy from a branch

1. Push the project files to GitHub.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for GitHub Pages to publish the site.

`index.html` uses relative asset paths, so it works from a repository subpath.

## Files

- `index.html` — portal markup and modal containers.
- `styles.css` — responsive visual system.
- `app.js` — app cards, group filtering, activities, local persistence, and teacher panel.
- `server.js` — small dependency-free local server.
- `public/manus-routes.json` — route manifest for the managed preview.

## Notes for classroom use

External app cards open a new browser tab. If a school network blocks an external site, a teacher can remove that card or replace it with another approved link through the teacher panel. The drawing canvas and typing activity work without an internet connection once the page is loaded.
