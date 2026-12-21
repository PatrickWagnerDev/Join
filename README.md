# Join

![Angular](https://img.shields.io/badge/Angular-DD0031?style=flat&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=flat&logo=sass&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)

Join is a Kanban-based task manager built as a group project. Users organize tasks on a shared board, assign them to contacts and keep track of their progress. It is built with Angular and uses Supabase as backend.

## Features

- **Board** – Four columns (To do, In progress, Await feedback, Done) with drag and drop, search and subtask progress.
- **Tasks** – Create, edit and delete tasks with title, description, due date, priority, category, assigned contacts and subtasks.
- **Contacts** – Alphabetically grouped contact list with detail view; add, edit and delete contacts.
- **Form Validation** – Custom validation without the HTML5 default validation.
- **Accessibility** – Dialogs keep the focus, close with Escape and return the focus; fields have names and linked error messages.
- **Responsive Design** – Usable from 320 px up to large screens, with vertically arranged board columns on mobile.
- **Account** – Sign up with name, email, password and privacy policy consent; log in, guest log in and log out. Protected pages redirect to the login, and the session survives a reload.
- **Guest Access** – Guests see the same board and contacts as registered users; their changes stay in the browser and are reset at the next guest login.
- **Summary** – Task counts per status, urgent tasks with the next deadline and a greeting based on the time of day.
- **Own Contact** – Your own account appears in the contact list and can be edited like any other contact.
- **Help** – An introduction to the board, opened with the help icon in the header or from the user menu on mobile.
- **Legal Pages** – Privacy Policy and Legal Notice, reachable with and without login.
- **Start Animation** – A short logo intro before the login.

## Technologies

- Angular 22
- TypeScript
- SCSS
- Supabase
- Vitest (unit tests, run with `npm test`)

## Workflow

The team worked according to Scrum principles:

- Development was organized in sprints.
- Tasks were managed on a Trello Kanban board.

## Credits

The design template and individual design elements are free to use and were provided by [Developer Akademie](https://developerakademie.com). Many thanks for providing them.

## Project Status

> **Current Status:** Completed. The project has been reviewed and accepted by Developer Akademie.

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org) v24.21.0
- npm (included with Node.js)

### Setup

Clone the repository:

```bash
git clone https://github.com/PatrickWagnerDev/Join.git
```

Create the file `src/environments/environment.ts` with the project URL and the publishable key. This file is excluded from the repository.

```ts
export const SUPABASE_CONFIG = {
  url: 'https://<project-ref>.supabase.co',
  publishableKey: 'sb_publishable_...'
};
```

Install the dependencies and start the development server:

```bash
npm install
npm start
```

Open `http://localhost:4200` in your browser.

## Project Structure

```text
src/
├── app/
│   ├── auth/            Login, sign up and start animation
│   ├── board/           Kanban board, task cards, task details and dialogs
│   ├── contact/         Contact list, details and contact form
│   ├── help/            Help page
│   ├── layout/          Shell with header, sidebar, mobile navigation, user menu and toast
│   ├── legal-notice/    Legal Notice
│   ├── privacy-policy/  Privacy Policy
│   ├── summary/         Summary page
│   ├── task/            Add Task page and the shared task form
│   ├── models/          Data types for contacts, tasks, subtasks and users
│   ├── services/        Data access, login and app state (e.g. auth, contacts, tasks)
│   ├── shared/          Reusable helpers, validators and components
│   ├── app.routes.ts    Routes; protected pages use the auth guard
│   └── auth-guard.ts    Redirects visitors to the login, public pages excepted
├── environments/        Supabase configuration (not in the repository)
└── styles/              Global styles: variables, mixins, breakpoints and reset
```

## Database

Join uses Supabase (PostgreSQL) as backend.

### Table `contacts`

| Column       | Type          | Description                                      |
| ------------ | ------------- | ------------------------------------------------ |
| `id`         | `bigint`      | Primary key, generated automatically             |
| `name`       | `text`        | First and last name                              |
| `email`      | `text`        | Email address, unique                            |
| `phone`      | `text`        | Phone number, digits with optional leading `+`   |
| `color`      | `text`        | Avatar color as hex value, e.g. `#FF7A00`        |
| `created_at` | `timestamptz` | Creation date, set automatically                 |

### Table `tasks`

| Column        | Type               | Description                                                                 |
| ------------- | ------------------ | --------------------------------------------------------------------------- |
| `id`          | `bigint`           | Primary key, generated automatically                                        |
| `title`       | `text`             | Title, required                                                             |
| `description` | `text`             | Description, optional                                                       |
| `due_date`    | `date`             | Due date                                                                    |
| `priority`    | `text`             | `urgent`, `medium` (default) or `low`                                       |
| `category`    | `text`             | `technical-task` or `user-story`                                            |
| `status`      | `text`             | `todo` (default), `in-progress`, `await-feedback` or `done`                 |
| `position`    | `double precision` | Order inside a column, a task dropped between two others gets their average |
| `created_at`  | `timestamptz`      | Creation date, set automatically                                            |

### Table `subtasks`

| Column       | Type          | Description                                          |
| ------------ | ------------- | ---------------------------------------------------- |
| `id`         | `bigint`      | Primary key, generated automatically                 |
| `task_id`    | `bigint`      | Task of the subtask, deleted together with the task  |
| `title`      | `text`        | Title, required                                      |
| `done`       | `boolean`     | Whether the subtask is completed, default `false`    |
| `created_at` | `timestamptz` | Creation date, set automatically                     |

### Table `task_contacts`

Links tasks to their assigned contacts (many to many). The primary key is the pair `task_id` and `contact_id`. A link is deleted together with its task or its contact. Removing a contact from a task only deletes the link, the contact itself is never deleted this way.

### Authentication

Accounts are handled by Supabase Auth with email and password. The name and avatar color of a user are stored in the user metadata, and signing up also adds the user to the `contacts` table unless a contact with the same email already exists. The session is kept in the browser, so a reload keeps the user logged in. All database access goes through the Supabase client in `src/app/services/supabase.ts`.

### Access

Row Level Security is enabled on all tables. Since Join is a demo project, all users share the same data and have full read and write access. Guests see the same data, but their changes stay in the browser and are reset at the next guest login.

### Dummy Data

The database contains 12 dummy contacts. Their email addresses use the reserved domain `join-demo.test` and their phone numbers are intentionally invalid, so no real person can be contacted.

It also contains 7 dummy tasks across all four statuses, with 15 subtasks and assigned contacts.

## About

This is an educational group project and is not intended for production use by third parties. External contributions are not accepted.

## License

No license has been assigned to this project.

This project was created for educational and portfolio purposes and is not distributed under an open-source license.

## Authors

- **[Patrick Wagner](https://github.com/PatrickWagnerDev)**
- **[Stefan Schmotzer](https://github.com/StefanSchmotzer)**
- **[Naiba Radshabov](https://github.com/naiba19)**