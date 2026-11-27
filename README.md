# AttendFlow – Employee Attendance System (Front-End Prototype)

A lightweight, dependency-free attendance management prototype with two portals: an **Admin dashboard** for HR teams and an **Employee portal** for personal attendance and leave requests. It is built with plain HTML, CSS and JavaScript, so there is nothing to install or compile.

> **Prototype notice:** All data is demo data and there is no real authentication. See [Limitations](#limitations).

---

## Features

### Sign-in
- Single sign-in page that chooses the portal from the email address:
  - an email containing `@admin` opens the **Admin portal**
  - an email containing `@employee` opens the **Employee portal**
- Any non-empty password is accepted (demo only).

### Admin portal
- **Overview:** KPI cards (total employees, present, late, absent or on leave), a 14-day attendance trend line chart, a donut chart of today’s status, attendance by department, and a live activity feed.
- **Attendance:** searchable table with status and department filters, hours worked, check-in method (QR or GPS) and pagination.
- **Employees:** directory cards with department, ID, email and status.
- **Leave requests:** approve or reject pending requests. A badge and toast notify the admin when a new request arrives.
- **Export CSV:** downloads the currently filtered attendance table.

### Employee portal
- **My overview:** greeting, status, check-in time and hours worked today, and an attendance table.
- **My leave requests:** submit a leave request (type and dates) and track its status (Pending, Approved or Rejected).

### General
- Light and dark theme (the choice is remembered in `localStorage`).
- Responsive layout with a collapsible sidebar on small screens.
- Charts are drawn with inline SVG, with no chart libraries.

---

## Project structure

```
.
├── index.html   # Page markup: login screen, admin views, employee views
├── styles.css   # Styling, theming (light/dark) and responsive rules
├── data.js      # Demo data: employees, trend, leave requests, activity feed
├── app.js       # Application logic: rendering, filters, routing, login, leave sync
└── README.md
```

`data.js` must load before `app.js` (this is already set up in `index.html`).

---

## Getting started

No build step or package manager is needed.

**Option 1 – Live Server (recommended)**
1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

**Option 2 – Open the file directly**
Double-click `index.html`. Most features work, but browsers can treat `file://` pages differently for storage, so use Live Server if the leave-request sync below doesn’t behave.

**Option 3 – Any static server**
```bash
python -m http.server 8000
# then visit http://localhost:8000
```

---

## Demo credentials

| Portal   | Email example          | Password            |
|----------|------------------------|---------------------|
| Admin    | `hr@admin.com`         | any non-empty value |
| Employee | `priya@employee.com`   | any non-empty value |

The employee’s display name is derived from the part of the email before the `@` (for example `priya.nair@employee.com` becomes “Priya Nair”). Leave requests are linked to the admin view by this name.

---

## Trying the leave-request flow

1. Open the app in **two browser tabs** on the same address.
2. In tab 1, sign in as an employee (`priya.nair@employee.com`) and submit a request under **My leave requests**.
3. In tab 2, sign in as an admin (`hr@admin.com`). A toast and a red badge on **Leave requests** show the new request.
4. Approve or reject it. The employee’s request table updates to match.

Requests are stored in `localStorage` under the key `attendflow-leave-requests` and shared between tabs using the `storage` event, a `BroadcastChannel` named `attendflow-leaves` and window focus.

---

## How it works

| Area | Where | Notes |
|------|-------|-------|
| Demo data | `data.js` | `EMPLOYEES`, `TREND`, `LEAVES`, `FEED` |
| Charts | `overview()` in `app.js` | Line and donut charts generated as SVG strings |
| Table filtering | `filtered()` and `table()` | Search, status and department filters; 8 rows per page |
| Routing | `route()` | Hash-based (`#overview`, `#attendance`, `#employeeHome`, …); allowed views depend on the role |
| Leave sync | `syncLeaves()`, `saveLeaves()` | Seed requests plus those saved in `localStorage` |
| Theme | `#theme` handler | Sets `data-theme` on `<html>`, saved as `af-theme` |

---

## Connecting a real backend

`data.js` is the only data source. To go beyond a prototype:

1. Replace the arrays in `data.js` with `fetch()` calls to your API.
2. Replace the email-marker login in `app.js` with real authentication (for example sessions or JWT) and server-side role checks.
3. Store leave requests on the server instead of `localStorage`, and push updates with WebSockets or Server-Sent Events.
4. Escape any server-provided text before inserting it with `innerHTML`, or switch to `textContent` or a templating library.

---

## Limitations

- **No real authentication.** Role is chosen by the email text and any password works. Do not use this for real data.
- **Data resets on reload**, except for the theme and leave requests held in `localStorage`.
- **Demo data is static.** The activity feed, trend and attendance figures do not change as users act.
- **Unlisted employee emails.** Employee demo addresses in `data.js` use `@acme.demo`, so an `@employee` sign-in is treated as a new user and may show empty attendance fields (see Known issues).
- **Single browser only.** Leave-request sharing works between tabs of the same browser, not between devices.

### Known issues
- In the `@employee` sign-in handler in `app.js`, the first branch creates a fallback user without `status`, `in`, `out` or `method`, so the status card can show “undefined”. A second, identical `else if` branch below it (which sets these defaults) is never reached. Remove the first branch, or add the defaults to it.
- `styles.css` contains an unused `.demo-actions` rule.
- The seeded leave request for “Dr. Karthik Rao” does not match the employee name “Karthik Rao”, so it will not appear in that employee’s own list.

---

## Tech stack

HTML5 · CSS3 (custom properties, grid, flexbox) · Vanilla JavaScript (ES6+) · Inline SVG · Web Storage and BroadcastChannel APIs

## License

No license has been specified. Add one (for example MIT) before sharing publicly.
