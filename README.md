# Join

![Angular](https://img.shields.io/badge/Angular-DD0031?style=flat&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=flat&logo=sass&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)

Join is a Kanban-based task manager built as a group project. Users organize tasks on a shared board, assign them to contacts and keep track of their progress. It is built with Angular and uses Supabase as backend.

**Website:** Not available yet

## Planned Features

- **Account** – Sign up with privacy policy consent, log in, guest log in and log out. Protected pages redirect to the login.
- **Summary** – Task counts per status, the next deadline and a greeting based on the time of day.
- **Board** – Four columns (To Do, In Progress, Awaiting Feedback, Done) with drag and drop, search and subtask progress.
- **Tasks** – Create, edit and delete tasks with title, description, due date, priority, category, assigned contacts and subtasks.
- **Contacts** – Alphabetically grouped contact list with detail view; add, edit and delete contacts, including your own.
- **Shared Workspace** – All users, including guests, work with the same board, contacts and tasks.
- **Form Validation** – Custom validation without the HTML5 default validation.
- **Responsive Design** – Usable from 320 px up to large screens, with vertically arranged board columns on mobile.
- **Help and Legal Pages** – Help, Legal Notice and Privacy Policy.

## Technologies

- Angular 22
- TypeScript
- SCSS
- Supabase
- Vitest (unit tests, run with `npm test`)

## Workflow

The team works according to Scrum principles:

- Development is organized in sprints.
- Tasks are managed on a Trello Kanban board.

## Credits

The design template and individual design elements are free to use and were provided by [Developer Akademie](https://developerakademie.com). Many thanks for providing them.

## Project Status

> **Current Status:** In Development

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org) v24.21.0
- npm (included with Node.js)

### Setup

Clone the repository:

```bash
git clone https://github.com/PatrickWagnerDev/Join.git
```

Create the Supabase configuration by copying `src/environments/environment.example.ts` to `src/environments/environment.ts` and filling in the project URL and the publishable key. This file is excluded from the repository.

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

### Access

Row Level Security is enabled. Since Join is a demo project, all users, including guests, share the same data and have full read and write access to all contacts.

### Dummy Data

The database contains 12 dummy contacts. Their email addresses use the reserved domain `join-demo.test` and their phone numbers are intentionally invalid, so no real person can be contacted.

## About

This is an educational group project and is not intended for production use by third parties. External contributions are not accepted.

## License

No license has been assigned to this project.

This project was created for educational and portfolio purposes and is not distributed under an open-source license.

## Authors

- **[Patrick Wagner](https://github.com/PatrickWagnerDev)**
- **[Stefan Schmotzer](https://github.com/StefanSchmotzer)**
- **[Naiba Radshabov](https://github.com/naiba19)**