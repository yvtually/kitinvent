# User Prompts Log — Asteroid City Pet Care & Stock Ledger

A chronological record of all prompts used to design and iterate on this application.

---

## Prompt 1 — Initial Application Specification

Build a responsive, single-page web application for a Shared Pet Care & Stock Tracker Dashboard styled after Wes Anderson's Asteroid City.

**Visual & Typography Specs:**
- Palette: Background `#F2DFC4`, Card surfaces `#FAF4E6`, Primary text/borders `#2D2621`, Terracotta `#C86D51`, Turquoise `#57A0A2`, Mustard Yellow alert `#E5B24C`, Vermilion Red alert `#C64333`, Sage Green completed `#6E8C6D`.
- Typography: Use Google Fonts Jost (uppercase tracked headers, clean UI) and Courier Prime (timestamps, numbers, doses, inventory counts).
- Aesthetic: Flat mid-century modernist UI with crisp `2px solid #2D2621` borders, subtle `3px 3px 0px #2D2621` hard offset shadows, centered symmetrical headers, and vintage stamp/badge styling. No soft gradients or blurry drop shadows.

**Core Features & Logic (Timezone: Asia/Singapore / UTC+8):**
- **Access & Caretaker Tagging:** No passwords/login walls. On first load on a device, show a lightweight "Who is on duty?" modal allowing the user to pick/enter their name (saved to localStorage and changeable anytime via a top-right badge).
- **First-Use Inventory Onboarding:** If inventory has not been initialized yet, display a clean setup modal prompting the user to enter starting quantities for:
  - Food (g)
  - Vetmedin (ml)
  - Sildenafil (tabs)
  - Nexgard (doses)
  - Diapers (pcs)
  - Last Librela Injection Date (date picker)
- **Daily Task List (Disappearing Tasks):**
  - Food: 07:00 AM & 09:00 AM (200g each)
  - Sildenafil: 07:00 AM, 03:00 PM & 11:00 PM (2 tabs each)
  - Vetmedin: 11:00 AM & 11:00 PM (0.35ml each)
  - Nexgard: Monthly on the 18th (1 dose). If missed on the 18th, carry it over into a top "MISSED / OVERDUE" banner until checked off.
  - Librela Vax: Every 6 weeks (42 days after last dose), automatically snapping forward to the next Saturday/Sunday if the 42-day mark lands on a weekday. Carry over if overdue.
  - Clicking "DONE" removes the task from the active list, deducts the dose from inventory, and moves it into a collapsible "Completed Today" log showing the timestamp and caretaker name, with an "UNDO" button.
- **Inventory Tracker Section:**
  - Display clear cards for Food, Vetmedin, Sildenafil, Nexgard, Librela (next due date countdown), and Diapers.
  - Include an "EDIT" button on each card to manually override current stock or daily consumption rate, plus a small audit caption (`Last edited by [Name]`).
  - Diapers: Include a quick `-1 USED` button right on the card to log daily usage in real time, tracking actual logged daily usage for a rolling average.
- **Low-Stock Alerts:**
  - Food, Vetmedin, Sildenafil: Yellow (`#E5B24C`) when ≤ 30 days left; Red (`#C64333`) when ≤ 14 days left.
  - Diapers: Based strictly on actual logged usage average (Yellow ≤ 30 days, Red ≤ 14 days).
  - Nexgard: Yellow when 2 doses remain; Red when ≤ 1 dose remains.
- **Daily Handoff Note:** A shared quick-note box for caretakers (e.g., "Ate half of 9am food").
- **Persistence:** Structure data cleanly in state with localStorage fallback and clearly marked Firestore hooks so it can sync live across caretakers when connected to a Firebase project.

---

## Prompt 2 — Combine Time Slots, Move Second Meal, & Add Supplements

1. combine checklist items that share the same time
2. second meal at 5pm
3. add Antinol (1 dose daily) to 7am morning meal and inventory & supply monitor
4. add Renal N to 7am morning meal only
5. add Heart supplement to 5pm second meal only

---

## Prompt 3 — Medication/Supplement Images & Mobile Header Optimization

1. replace text with the following images with their dosage under respective images. adjust aspect ratio if needed for easy view
2. there is no image for food, leave format as it is and as the first item
3. minimise scrolling on mobile: focus on date and time, remove title of dashboard, keep Remaining Today:/ Overdue:/ Stock Alerts:

*Attached assets:*
- `/public/assets/aistudio/sildenafil_1e0cc7bd.jpeg` (Sildenafil)
- `/public/assets/aistudio/nexgard_85d9cc27.jpeg` (Nexgard)
- `/public/assets/aistudio/vetmedin_49a4f6cb.png` (Vetmedin)
- `/public/assets/aistudio/antinol_69df28a1.jpeg` (Antinol)
- `/public/assets/aistudio/renal_n_8ea7e879.jpeg` (Renal N)
- `/public/assets/aistudio/heart_supplement_d01f7d8f.jpeg` (Heart supplement)

---

## Prompt 4 — Daily Diaper Usage Checklist Item

add diaper to last daily care item after 11pm with option for 1, 2, 3, 4, 5 diapers used

---

## Prompt 5 — Single-Line 7 AM Images

fit all images into 1 line at 7am

---

## Prompt 6 — Visual Hierarchy & Daily Alert Acknowledgment

1. time should be obvious
2. food at 7am and 5pm should be obvious so won't miss out
3. move Setup to the right corner smaller size
4. remove Remaining Today:/ Overdue:/ Stock Alerts: bar
5. Overdue:/ Stock Alerts: to appear daily for acknowledgment until inventory adjusted

---

## Prompt 7 — Add Food Image

add image to Food

*Attached asset:*
- `/public/assets/aistudio/image_709f6940.png` (Food icon)

---

## Prompt 8 — Cutout Food Vector & Diapers Card Header Cleanup

1. replace image for Food to attached vector
2. remove after 11pm and diapers used today, make Diapers Used Today as box header

*Attached asset:*
- `/public/assets/aistudio/dogfood-Photoroom_a84a1b2c.png` (Transparent Food vector)

---

## Prompt 9 — Collate Prompts

collate all prompts and store them in PROMPTS.md
