# 📋 Job Application Tracker

A **100% local** web app that keeps your entire job hunt in one place: which companies you applied to,
which tailored resume you sent, where each application stands in the hiring pipeline, your follow-ups,
and which resume versions are actually getting you interviews.

Nothing is uploaded anywhere. There's no login, no cloud, no account, no API keys. The app runs on
*your* computer and your data stays in a file on *your* computer.

![Job Application Tracker — list view](docs/screenshot.png)

---

## Table of contents

1. [What is this and why use it?](#-what-is-this-and-why-use-it)
2. [The big idea: the resume filename generator](#-the-big-idea-the-resume-filename-generator)
3. [Feature tour — every part of the screen explained](#-feature-tour--every-part-of-the-screen-explained)
4. [Install it (beginner-friendly, step by step)](#-install-it-beginner-friendly-step-by-step)
5. [Run it](#-run-it)
6. [How to use it day-to-day](#-how-to-use-it-day-to-day)
7. [Your data: where it lives & does it persist?](#-your-data-where-it-lives--does-it-persist)
8. [Troubleshooting / FAQ](#-troubleshooting--faq)
9. [For developers](#-for-developers)

---

## 🧭 What is this and why use it?

When you apply to a lot of jobs, three things get messy fast:

1. **Your resume files** — you tailor a resume per company, and your Downloads folder becomes
   `resume.pdf`, `resume (1).pdf`, `resume-final-v2.pdf`… and you forget which one you sent where.
2. **Where each application stands** — applied? heard back? interview scheduled? ghosted?
3. **What's actually working** — are "Data Scientist" applications getting more interviews than
   "ML Engineer" ones? Which resume version performs best?

This app fixes all three. It gives every resume a **clean, consistent filename**, tracks each
application through a **status pipeline**, logs your **follow-ups**, and shows you an
**interview-rate dashboard** so you can see what's working.

---

## 💡 The big idea: the resume filename generator

This is the feature everything else is built around.

When you add an application, the app instantly generates the **exact filename you should save your
resume as**, in a tidy, sortable, consistent format:

```
Resume_{Company}_{ProfileCategory}_{YYYY-MM-DD}.pdf
```

**Example:** applying to *OpenAI* for a *Forward Deployed Engineer* role on *June 13, 2026* gives you:

```
Resume_OpenAI_Forward_Deployed_Engineer_2026-06-13.pdf
```

The form shows this name live as you type, with a **one-click Copy button**. You copy it, save your
tailored resume PDF under that exact name on your computer, and paste the file's location into the
"Resume Path" field. Now every resume you've ever sent is named consistently and is easy to find —
and the app remembers which file went to which company.

> Why this matters: because the name includes the company, the role category, and the date, your
> resumes sort themselves and you'll never again wonder "which version did I send to this company?"

---

## 🖥 Feature tour — every part of the screen explained

### Top bar
- **Applications / Resume Performance** — two tabs. "Applications" is your main list; "Resume
  Performance" is the analytics dashboard.
- **+ Add Application** — opens the form to log a new application.

### The Add / Edit form
Fields you fill in (most are optional except Company Name and Profile Category):
- **Company Name** *(required)* — e.g. "OpenAI".
- **Job Role** — the title the company used, e.g. "Forward Deployed Engineer".
- **Profile Category** *(required)* — a **normalized** category you pick from a fixed list
  (Data Scientist, ML Engineer, AI Engineer, Forward Deployed Engineer, …). This is the secret to
  good grouping: even if two companies call the role different things, you tag both with the same
  category so your stats and grouping stay consistent.
- **Company's Role Name** — the company's own custom/internal title, if it differs.
- **Job Posting URL / Job Description Link** — links you can click later.
- **Resume Path** — where you saved the resume file on your computer.
- **Date Applied**, **Status**, **Date Interviewed**, **Point of Contact**, **Contact Email**,
  **Notes**.
- **The blue box at the top** shows the auto-generated resume filename with a **Copy** button.

### The Applications list
A row (or card) per application showing company, role/profile, date applied, status, and whether you
interviewed. Tools above the list:
- **Filter by profile** — show only one category (e.g. only "Data Scientist").
- **Filter by status** — Applied, Screening, Interview Scheduled, Interviewed, Offer, Rejected,
  Ghosted, Withdrawn.
- **Filter by interviewed** — yes / no / any.
- **Sort** — newest applied, oldest applied, company A→Z, company Z→A.
- **Group by profile** — splits the list into sections per category.
- **List / Grid toggle** — table view or card view. *Your choice is remembered* (saved in your
  browser) so it stays the way you left it.
- **Infinite scroll** — just keep scrolling; more applications load automatically.

### The detail panel (click any application)
Opens a side panel with everything about that application:
- Full metadata and clickable posting/JD links.
- The generated resume filename with a Copy button.
- **Update status** — click any status chip to move the application along the pipeline. Setting it to
  **Interviewed** or **Offer** automatically marks it as "interviewed" and fills in an interview date.
- **Follow-ups** — click **Log Follow-Up** to record the date and the **new subject line** you used.
  There's a built-in reminder of the recommended follow-up strategy.
- **Delete** — a button (bottom-left) to remove the application.

### The status pipeline
```
Applied → Screening → Interview Scheduled → Interviewed → Offer
                                          (or) Rejected / Ghosted / Withdrawn
```
Reaching **Interviewed** or **Offer** flips the "interviewed" flag on automatically — that's what
powers the interview-rate analytics.

### Resume Performance dashboard
- Headline numbers: total applications, how many led to interviews, offers, and your overall
  **interview rate**.
- **Interview rate by profile category** — see which kinds of roles convert best.
- **Performance by resume version** — see which specific resume files landed interviews.

---

## 🚀 Install it (beginner-friendly, step by step)

You don't need to be a developer. Follow these steps exactly.

### Step 1 — Install Node.js (one time only)
Node.js is the engine that runs this app. **You need version 22 or newer.**

- Go to **https://nodejs.org** and download the **LTS** version for your operating system, then run
  the installer (just click Next/Continue).
- To confirm it worked, open your terminal (on Mac: *Terminal* app; on Windows: *PowerShell*) and type:
  ```bash
  node --version
  ```
  You should see something like `v22.x.x` or higher. If you do, you're good.

### Step 2 — Get the code
**Option A — Download the ZIP (easiest, no Git needed):**
1. On the GitHub page, click the green **Code** button → **Download ZIP**.
2. Unzip it. You'll get a folder named `job-application-tracker`.

**Option B — Clone with Git (if you have Git):**
```bash
git clone https://github.com/Ayushs6/job-application-tracker.git
```

### Step 3 — Open a terminal *inside that folder*
- **Mac:** right-click the folder → *New Terminal at Folder*, **or** type `cd ` (with a space) in
  Terminal and drag the folder onto the window, then press Enter.
- **Windows:** open the folder, click the address bar, type `powershell`, press Enter.

### Step 4 — Install the app's dependencies (one time)
Copy-paste this and press Enter (it downloads the building blocks the app needs):
```bash
npm run install:all
```
This takes a minute or two the first time.

### Step 5 — (Optional) Load sample data
Want to see the app with example applications already in it?
```bash
npm run seed
```
You can skip this and start with an empty tracker — totally up to you.

---

## ▶️ Run it

Every time you want to use the app:

```bash
npm run dev
```

Then open your web browser and go to:

> ### http://localhost:5173

That's it. To **stop** the app, go back to the terminal and press **Ctrl + C**.

> ℹ️ One command starts everything — both the web page and the behind-the-scenes data server boot
> together. You only ever need to remember `npm run dev`.

---

## 📝 How to use it day-to-day

1. Click **+ Add Application**.
2. Type the company, pick the **Profile Category**, set the date.
3. The blue box shows your resume filename — click **Copy**, then save your tailored resume PDF under
   that exact name on your computer. Paste its location into **Resume Path**.
4. As things progress, open the application and click a **status chip** to update it.
5. To nudge a company, open the application → **Log Follow-Up** → record the new subject line you used.
6. Check the **Resume Performance** tab to see which profiles and resumes are landing interviews.

---

## 💾 Your data: where it lives & does it persist?

**Your data is saved permanently on your computer and survives restarts.** Here's exactly how:

- Everything you enter is stored in a single database file: **`server/data/tracker.db`**.
- Stopping the app (closing the terminal or pressing Ctrl+C) only stops the *web server* — it does
  **not** touch your data. The next time you run `npm run dev`, all your applications, follow-ups, and
  statuses are exactly where you left them.
- This file is **never** uploaded anywhere and is excluded from Git, so it won't get pushed to GitHub.
- **The only ways to lose data** are: deleting `server/data/tracker.db` yourself, or running the
  force-reseed command (`npm run seed -- --force`), which wipes existing data and reloads samples.
- **Backup tip:** to back up your tracker, just copy the `server/data/tracker.db` file somewhere safe.

---

## 🧰 Troubleshooting / FAQ

**The page won't load / says it can't connect.**
Make sure the terminal still shows the app running (you should see lines from `server` and `client`).
If you closed it, run `npm run dev` again.

**"Port already in use" error.**
Another copy is probably still running. Close other terminals running the app, or restart your
computer, then `npm run dev` again.

**Does this work offline?**
Yes. Once installed, it needs no internet at all.

**Can other people see my applications?**
No. It runs only on your machine at `localhost`. Nobody else can reach it.

**I closed the terminal — did I lose my applications?**
No. See [Your data](#-your-data-where-it-lives--does-it-persist) above. Just run `npm run dev` again.

**How do I start completely fresh?**
Delete the file `server/data/tracker.db`, then run `npm run dev` again.

---

## 👩‍💻 For developers

### Tech stack
| Layer    | Choice |
|----------|--------|
| Frontend | React + Vite + TypeScript + Tailwind CSS v4 |
| Backend  | Node.js + Express + TypeScript (run via `tsx`) |
| Database | SQLite via Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) module |

> **Why `node:sqlite` instead of Prisma/Drizzle + better-sqlite3?** Native-compiled SQLite drivers
> frequently lack prebuilt binaries for brand-new Node releases, which breaks `npm install`. Node's
> built-in `node:sqlite` ships with the runtime, needs zero native compilation, and keeps the app
> fully local — at the cost of writing a thin typed repository layer instead of using an ORM.

### Commands
```bash
npm run install:all   # install root + server + client deps
npm run dev           # start API (:4000) + web app (:5173) together
npm run seed          # load sample data (add -- --force to wipe & reseed)
npm test              # run the resume-filename generator unit tests
npm run build         # type-check server + production-build client
```

### How the two servers fit together
- The **API** (Express) runs on port **4000** and owns the database.
- The **web app** (Vite) runs on port **5173** and is what you open in the browser.
- Vite proxies any `/api/*` request to the API server, so the frontend just uses relative paths.

### REST API (base `http://localhost:4000/api`)
| Method & path | Description |
|---|---|
| `GET /applications` | List with cursor pagination + filters (`profileCategory`, `status`, `interviewed`, `cursor`, `limit`, `sort`) |
| `GET /applications/:id` | Fetch one |
| `POST /applications` | Create (auto-generates `resumeFileName`) |
| `PATCH /applications/:id` | Update fields / status |
| `DELETE /applications/:id` | Delete |
| `GET /applications/:id/followups` · `POST …/followups` | List / add follow-ups |
| `GET /profiles` | Profile category + status lists |
| `GET /stats/resume-performance` | Interview rate by profile and resume |

Pagination is **keyset/cursor based**: responses include `{ items, nextCursor, hasMore }`; pass
`nextCursor` back as `cursor` for the next page. This powers the infinite scroll cleanly under any sort.

### Project structure
```
.
├── package.json              # root: `npm run dev` (concurrently runs both)
├── docs/screenshot.png       # UI screenshot used in this README
├── server/
│   ├── src/
│   │   ├── index.ts          # Express app + route wiring
│   │   ├── db.ts             # node:sqlite connection + schema
│   │   ├── seed.ts           # sample data
│   │   ├── constants/        # profile categories + status pipeline
│   │   ├── lib/resumeFilename.ts (+ .test.ts)  # core generator + unit tests
│   │   ├── repo/             # applications / followups / stats data access
│   │   └── routes/           # REST handlers
│   └── data/                 # SQLite file lives here (gitignored)
└── client/
    └── src/
        ├── App.tsx           # layout, filters, view toggle, infinite scroll
        ├── api/client.ts     # typed fetch wrapper
        ├── hooks/            # useApplications (infinite scroll + cursor)
        ├── lib/              # client mirror of the filename generator (live preview)
        └── components/       # form, list/grid, detail panel, stats
```

---

## 📄 License

MIT — free to use, copy, and modify. See [LICENSE](LICENSE).
