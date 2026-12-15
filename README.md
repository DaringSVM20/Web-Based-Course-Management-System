# Web-Based Course Management System

A full-stack learning management system (LMS) inspired from built with Brightspace Pulse portal built with **React, Node.js/Express and MySQL**.
Instructors create courses and assignments and grade submissions. Students enroll in courses, submit assignments, and view their grades and feedback.

Built as the CSS 2212 Database Systems Lab mini project at MIT Manipal (2026) by **Shlok Verma** and **Isha Sarvani Telikicherla**. The design follows Project 12 (Course Management System) in Silberschatz, *Database System Concepts*, Ch. 9.

The UI is styled after MIT Manipal's Brightspace portal: orange for students and green for instructors.

| Student | Instructor |
|---------|------------|
| ![Student courses](docs/screenshots/02-student-my-courses.jpg) | ![Instructor courses](docs/screenshots/06-instructor-my-courses.jpg) |
| ![Student grades](docs/screenshots/05-student-grades.jpg) | ![Grade students](docs/screenshots/08-instructor-grade-students.jpg) |

More screenshots are in [`docs/screenshots`](docs/screenshots).

---

## Tech Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, Vite, Tailwind CSS, Fetch API |
| Backend  | Node.js, Express 5, mysql2 (connection pool) |
| Database | MySQL / MariaDB (XAMPP) |

## Features

- **Role-based login** for students and instructors, each with its own dashboard
- **Course cards** with cover images, course codes and term info, as on Brightspace
- **Students:** browse courses, enroll, see assignments with status badges (Submitted / Pending / Overdue), submit work, and view grades, feedback and their average
- **Instructors:** create courses and assignments, see all submissions for their courses, and grade them with marks and feedback (re-grading updates the existing grade)

## Database Design

7 tables normalized to 3NF:

`instructor` · `student` · `course` · `enrollment` · `assignment` · `submission` · `grade`

- PK/FK constraints with `ON DELETE CASCADE`
- Composite primary key on `enrollment (student_id, course_id)`
- `UNIQUE` constraints on emails, one submission per student per assignment, and one grade per submission
- `CHECK` constraints: `credits > 0` and `0 <= marks <= 100`

### Stored Procedures

| Procedure | What it does |
|-----------|--------------|
| `EnrollStudent` | Enrolls a student; raises a custom error via `SIGNAL SQLSTATE '45000'` if they are already enrolled |
| `SubmitAssignment` | Records a submission; rejects duplicates with a custom error |
| `GradeSubmission` | Inserts or updates a grade inside an explicit **transaction**; an `EXIT HANDLER` rolls back on any error |
| `GetStudentGrades` | Lists a student's submissions with course, assignment and grade (multi-table JOIN + LEFT JOIN) |
| `GetInstructorSubmissions` | Lists all submissions for an instructor's courses, ungraded first |

## REST API (14 endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/login` | Log in as a student or instructor |
| GET  | `/api/courses` | All courses, with instructor names |
| GET  | `/api/courses/instructor/:id` | Courses taught by an instructor |
| GET  | `/api/courses/student/:id` | Courses a student is enrolled in |
| POST | `/api/courses` | Create a course |
| POST | `/api/enroll` | Enroll a student (`EnrollStudent`) |
| GET  | `/api/assignments/course/:id` | Assignments for a course |
| GET  | `/api/assignments/student/:id` | A student's assignments, with submission status |
| GET  | `/api/assignments/instructor/:id` | All assignments across an instructor's courses |
| POST | `/api/assignments` | Create an assignment |
| POST | `/api/submit` | Submit an assignment (`SubmitAssignment`) |
| GET  | `/api/grades/student/:id` | A student's grades (`GetStudentGrades`) |
| GET  | `/api/grades/instructor/:id` | Submissions to grade (`GetInstructorSubmissions`) |
| POST | `/api/grade` | Grade or re-grade a submission (`GradeSubmission`) |

## Project Structure

```
.
├── cms_schema.sql      # tables, seed data, stored procedures
├── backend/
│   ├── db.js           # MySQL connection pool
│   └── index.js        # Express REST API
└── frontend/
    └── src/
        ├── api.js
        ├── App.jsx
        ├── components/Layout.jsx
        └── pages/      # Login, StudentDashboard, InstructorDashboard
```

## Running Locally

**1. Database**

1. Install [XAMPP](https://www.apachefriends.org/) and start **MySQL**.
2. Import `cms_schema.sql`, either in phpMyAdmin (`http://localhost/phpmyadmin` → Import) or from the command line:
   ```bash
   mysql -u root < cms_schema.sql
   ```
   This creates the `cms_db` database, the tables, the seed data and the stored procedures.

**2. Backend** (runs on `http://localhost:5000`)

```bash
cd backend
npm install
npm run dev
```

The DB connection is set in `backend/db.js` (default: `root` with an empty password, as in XAMPP).

**3. Frontend** (runs on `http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

**Demo logins** (password `pass123` for all)

- Student: `shlok@cms.edu`
- Instructor: `ramesh@cms.edu`

## Known Limitations

This is a lab project focused on database design, so:

- Passwords are stored in plain text, and there is no hashing or token-based auth
- Submissions are recorded without file upload
- Each course has a single instructor, and there is no admin role
- It runs locally only and is not deployed

## Troubleshooting

- **XAMPP MySQL crashes on startup on Windows 11** (`InnoDB: Failing assertion: slot`): add these lines under `[mysqld]` in `xampp/mysql/bin/my.ini`:
  ```ini
  innodb_use_native_aio=0
  innodb_flush_method=normal
  ```
- **Frontend can't reach the API:** make sure the backend is running on port 5000 (see `frontend/src/api.js`).
