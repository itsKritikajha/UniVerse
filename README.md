# UniVerse

### Team: FutureBits

UniVerse is a one-stop campus companion for academic resources, campus notices, lost and found support, and queue management.

## Problem Statement

Campus information is often scattered across notice boards, chat groups, departments, and manual help desks. Students lose time finding notes, PYQs, official updates, lost items, and service queues.

## Solution

UniVerse centralizes daily campus workflows into a simple student dashboard:

- **Academic Vault:** Department, course, semester, notes, and PYQ filtering.
- **Campus Notice Hub:** Exam and event notices filtered by department/course.
- **Lost & Found:** Post and search lost or found items, with suggestion prompts.
- **Smart Queue:** Mock QR-based queue token flow for campus services.

## Tech Stack

| Category | Technologies |
| :--- | :--- |
| Frontend | HTML, CSS, JavaScript |
| Data / Backend Ready | Firebase Firestore, Firebase Storage |
| AI Ready | Gemini API suggestion flow placeholder |

## How to Run

Open `index.html` in a browser and complete the login form. The app runs in demo mode by default, so judges can test the flow without Firebase keys.

To connect Firebase later:

1. Add your Firebase project values in `firebase.js`.
2. Set `USE_FIREBASE` to `true` in `app.js`.
3. Create Firestore collections named `notesAndPYQs`, `lostfound`, and `notices`.

## Demo Flow

1. Login with any name, admission number, and department.
2. Complete the profile page.
3. Use the dashboard cards to open Academics, Notices, Lost & Found, and Smart Queue.
4. Test Lost & Found posting and searching in local demo mode.

## Repository

[GitHub Repository](https://github.com/GDGoC-GalgotiasUniversity/techsprint-2026-team-futurebits)

## Acknowledgement

Built for TechSprint Hackathon 2026 by Team FutureBits.
