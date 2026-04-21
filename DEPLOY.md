# NEXUS MEDIA OS v2 — DEPLOYMENT
## Update your existing Vercel site in 5 minutes

---

## YOU ALREADY HAVE:
- GitHub repo: afireforever/Nexus-Media
- Vercel connected to that repo
- Live URL from previous deployment

## WHAT'S NEW IN v2:
- Agents actually produce real output (fixed the "task completed" bug)
- Plain text responses instead of fragile JSON parsing
- 4000 token limit so agents write full deliverables
- Auto-chaining — agents trigger each other automatically
- Shared context — RAVEN sees what SCOUT found
- Approval queue for emails, content, spending
- Live web search on every agent call

---

## HOW TO UPDATE (pick one method):

### METHOD A — GitHub Website (easiest, no terminal)

1. Go to github.com/afireforever/Nexus-Media
2. DELETE all existing files (click each file → ... → Delete file → Commit)
   OR just replace them one by one:
3. Click "Add file" → "Upload files"
4. Drag ALL files from this unzipped folder into the upload area:
   - index.html
   - package.json
   - vite.config.js
   - src/main.jsx
   - src/App.jsx
5. Make sure files are at the ROOT level (not inside a subfolder)
6. Click "Commit changes"
7. Vercel auto-redeploys in ~60 seconds

### METHOD B — Terminal (faster if comfortable)

```bash
cd ~/path-to-your-nexus-media-folder
# Delete old files
rm -rf *
# Unzip new files here
unzip nexus-media-v2.zip -d .
# Or just copy the new files in
git add .
git commit -m "v2 — agents that actually work"
git push
```
Vercel picks it up automatically.

---

## VERCEL SETTINGS CHECK:
- Root Directory: should be `.` (root) since files are at top level now
- Framework: Vite (auto-detected)
- If it was set to `nexus-media` subfolder before, change it back to `.`

---

## FIRST THING TO DO WHEN LIVE:

1. Open your live URL
2. Tap 🚀 LAUNCH SPRINT
3. Watch DALLAS create the battle plan
4. Watch agents auto-chain to each other
5. Check Approvals tab for draft emails and content
6. Approve → Copy → Send/Post from your real accounts

---

## YOUR AGENCY IS REAL WHEN YOU:

1. Register nexusmedia.agency domain (~$20/yr on Namecheap)
2. Point it to your Vercel URL (Vercel → Settings → Domains)
3. Set up hello@nexusmedia.agency (Google Workspace $6/mo)
4. Create LinkedIn company page for NEXUS MEDIA
5. Post BLAZE's launch content to your LinkedIn
6. Send RAVEN's outreach emails from your Gmail
7. Walk into businesses on Central Ave in Hot Springs

The agents do the work. You press the buttons.
