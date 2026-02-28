# 🔥 FUNCTIONAL CONVERSION PROMPT FOR LIBRIUM

---

## Project Context

The full UI for Librium (Library Management System) has already been built using:

* HTML
* CSS
* Vanilla JavaScript

The current version displays dummy/static data in tables, cards, and dashboard stats.

Your task is to convert the existing UI into a fully functional system using only Vanilla JavaScript and browser localStorage.

Do NOT redesign UI.
Do NOT regenerate layout.
Only implement functionality by wiring logic to the existing elements.

---

## Core Requirement

Replace all dummy data with dynamic data powered by localStorage.

All features must work without page reloads.

---

## Data Architecture

Use localStorage as the database.

Create three data collections:

Books:

* id (number, unique)
* title (string)
* author (string)
* category (string)
* status ("Available" or "Issued")

Members:

* id (number, unique)
* name (string)
* email (string)
* phone (string)

IssuedRecords:

* id (number, unique)
* bookId (number)
* memberId (number)
* issueDate (string)
* returnDate (string)
* returned (boolean)

All data must persist after page refresh.

---

## Functional Requirements

### 1. Books Page

Implement:

* Add Book (form submission)
* Edit Book
* Delete Book (with confirmation)
* Dynamic rendering of book table
* Status badge (green for Available, red for Issued)
* Real-time search by title or author

After adding/editing/deleting:

* Table must re-render automatically
* No page reload

---

### 2. Members Page

Implement:

* Add Member
* Edit Member
* Delete Member (with confirmation)
* Dynamic rendering of members table
* Email validation before saving
* Real-time search by name

All data must persist in localStorage.

---

### 3. Issue Book Page

Implement:

* Dropdown to select available books only
* Dropdown to select member
* Issue Date and Return Date
* On submission:

  * Validate that book is available
  * Change book status to "Issued"
  * Create new record in IssuedRecords
  * Persist changes
  * Show success notification
  * Update tables and dashboard

Prevent issuing an already issued book.

---

### 4. Return Book Page

Implement:

* Display list of issued books where returned = false
* Return button for each record
* On return:

  * Mark record as returned = true
  * Change book status to "Available"
  * Update storage
  * Refresh UI instantly

---

### 5. Dashboard Page

Replace dummy stats with dynamic calculations:

* Total Books
* Total Members
* Issued Books Count
* Available Books Count

Also display:

Recent Activity:

* Last 5 issue or return actions

Dashboard must auto-update after any action.

---

## UI Behavior Rules

* No full page reloads
* Use DOM manipulation only
* Update only affected sections
* Show user feedback for every action
* Show empty state if no data exists

---

## Notifications

Implement simple toast system:

* Success message after add/edit/delete
* Error message for invalid actions
* Auto dismiss after few seconds

---

## Code Structure Rules

* Keep logic separated by responsibility
* Do not mix storage logic with UI rendering
* Use modular JavaScript files
* Avoid global variable pollution
* Use ES6 syntax
* Use event listeners, not inline onclick

---

## Performance Rules

* Avoid re-rendering entire page unnecessarily
* Re-render only affected tables
* Use efficient array methods (map, filter, find)

---

## Validation Rules

* All required fields must be validated
* Email must be valid format
* Cannot issue unavailable book
* Cannot return already returned book

---

## Optional Enhancements (If Possible)

* Dark mode toggle with persistence
* Export books as JSON file
* Import books from JSON file
* Local backup/restore system

---

## Final Expected Result

Librium must function like a real SaaS dashboard:

* Fully dynamic
* Data persists after reload
* Clean architecture
* Instant UI updates
* No hardcoded dummy content remaining
