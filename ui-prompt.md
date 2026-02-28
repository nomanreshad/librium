## Project Title

Librium — Modern Library Management System

---

## Project Overview

Design a modern, clean, and professional web-based Library Management System called **Librium**.

Librium helps librarians manage books, members, and borrowing activity efficiently.

The design must feel:

* Minimal
* Elegant
* Developer-friendly
* Calm and intelligent
* Inspired by modern SaaS dashboards

Avoid clutter. Prioritize usability.

---

## Target Users

Primary users:

* School librarians
* College libraries
* Small public libraries

Secondary users:

* Students
* Library members

---

## Design Style

### Visual Style

Use:

* Clean layout
* Plenty of whitespace
* Soft shadows
* Rounded corners (8px–12px radius)
* Modern typography

Design inspiration:

* Notion
* Stripe Dashboard
* Linear.app
* GitHub

---

## Color Palette

Primary Color:
Deep Indigo: #4F46E5

Secondary Color:
Soft Purple: #7C3AED

Accent Color:
Emerald Green: #10B981

Background:
Light Gray: #F9FAFB

Card Background:
White: #FFFFFF

Text Primary:
#111827

Text Secondary:
#6B7280

Danger:
#EF4444

---

## Typography

Font Family:

Inter

Hierarchy:

* Logo: Bold, large
* Headings: Semi-bold
* Body: Regular
* Labels: Medium

---

## Layout Structure

Create a Dashboard layout with:

Left Sidebar Navigation
Top Header
Main Content Area

---

## Sidebar Navigation Items

Include icons and labels:

* Dashboard
* Books
* Members
* Issue Book
* Return Book
* Categories
* Reports
* Settings

Sidebar should be collapsible.

---

## Header

Include:

Search bar
Notification icon
User profile avatar
Page title

---

## Pages to Design

---

### 1. Dashboard Page

Show summary cards:

* Total Books
* Total Members
* Issued Books
* Available Books

Also include:

Recent Activity List

Example:

John borrowed "Atomic Habits"
Sara returned "Clean Code"

---

### 2. Books Page

Table showing:

Book Cover
Title
Author
Category
Status (Available / Issued)
Action Buttons:

View
Edit
Delete

Include:

Add Book Button (Primary button)

---

### 3. Members Page

Table showing:

Member Name
Email
Phone
Books Borrowed
Status

Include Add Member Button

---

### 4. Issue Book Page

Form including:

Select Member
Select Book
Issue Date
Return Date

Submit Button

---

### 5. Return Book Page

List of issued books

Include:

Return Button

---

## Components to Design

Design reusable components:

Buttons:

Primary Button
Secondary Button
Danger Button

Cards

Tables

Forms

Input Fields

Modals

Badges:

Available (Green)
Issued (Red)

---

## Logo Design

Create text logo:

Librium

Style:

Modern
Minimal
Clean

Optional icon:

Abstract book shape
or
Stacked books
or
Library pillar

---

## UX Requirements

The interface must feel:

Fast
Professional
Easy to use

Avoid unnecessary decoration.

---

## Technical Context

This design will be implemented using:

HTML
CSS
JavaScript

So keep layout realistic and implementable.

Avoid impossible animations.

---

## Responsive Design

Design for:

Desktop first

Also support:

Tablet
Mobile

Sidebar becomes hamburger menu on mobile.

---

## Tone and Feeling

Librium should feel like:

Reliable
Professional
Intelligent
Calm

Like a premium productivity tool.

---

## Project structure
librium/
│
├── index.html
├── books.html
├── members.html
├── issue.html
├── return.html
├── settings.html
│
├── css/
│   ├── main.css
│   ├── dashboard.css
│   ├── books.css
│   ├── forms.css
│
├── js/
│   ├── main.js
│   ├── storage.js
│   ├── ui.js
│   ├── books.js
│   ├── members.js
│   ├── issue.js
│   └── return.js
│
├── assets/
│   ├── icons/
│   └── images/
│
└── data/
    └── dummy-data.js

---

"Make the design unique, modern, and portfolio-worthy. This should look like a real SaaS product used by thousands of libraries."
