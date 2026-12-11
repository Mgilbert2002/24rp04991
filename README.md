# RP Musanze FYP Portal

Node.js and Express portal for RP Musanze College final-year project proposals, supervisor review, and the completed-project library. The shared page header uses the RP/FYP academic emblem stored in `public/rp-fyp-portal-logo.png`.

## Requirements

- Node.js 20 or later
- MySQL 8 or compatible server

## Run locally

1. Create the database:

   ```sql
   CREATE DATABASE FYP CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. In this directory, copy `.env.example` to `.env` and set the MySQL credentials, the initial coordinator email and password, and a random session secret of at least 32 characters:

   ```powershell
   Copy-Item .env.example .env
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Install dependencies, download the sentence-embedding model once, and start the app:

   ```powershell
   npm install
   npm run originality:download-model
   npm start
   ```

4. Open `http://localhost:3000`. On startup, Sequelize creates missing tables and guarded additive migrations add the completed-submission match fields, optional student profile-image field, and department field when needed; they do not force-drop tables or alter existing project/proposal records. The initial coordinator account is created from `COORDINATOR_EMAIL` and `COORDINATOR_PASSWORD`. Coordinators can create additional coordinator accounts from the coordinator dashboard. The fixed department and program catalog is seeded automatically.

## Workflows

- Students register with their registration number, select a gender and department, choose a program from that department, confirm their password, sign in, search completed projects, and submit, edit, or delete proposals until they are approved. After a proposal is approved, its student can submit completed-project details for supervisor review.
- Students can optionally upload a JPEG, PNG, or WebP profile image (up to 5 MB) at registration. Images are stored outside the public directory and served only to the signed-in owner; an uploaded image appears in the shared header and on the student's dashboard.
- Signed-in students can update their name, gender, email, phone number, program, and profile image from the Profile link. Registration numbers cannot be changed; leaving the image field empty keeps the current photo.
- Student and staff password fields include a show/hide control.
- Proposal submission and every revision compare the title, problem, solution, and abstract semantically against all existing proposals, completed-project submissions, and published projects, regardless of student or approval status. The local `Xenova/all-MiniLM-L6-v2` sentence-embedding model computes separate cosine similarities weighted at 25%, 30%, 30%, and 15%. Only the model files are downloaded during setup; proposal text is processed locally and is not sent to an external service. The application requires the model cache and will not silently skip a check if the model is unavailable.
- Similarity thresholds are configurable through `ORIGINALITY_REVIEW_THRESHOLD` (default 40), `ORIGINALITY_HIGH_THRESHOLD` (default 60), and `ORIGINALITY_BLOCK_THRESHOLD` (default 80). Scores of 40 or higher are saved and shown to the assigned supervisor; the supervisor must review the matched project before approving or rejecting the proposal. Similarity is a warning, not a plagiarism decision: supervisors can clear a genuinely innovative proposal or reject a confirmed duplicate with comments. Coordinators can assign a supervisor even when a potential match is found. Each resubmission receives a fresh check, while previous checks and decisions remain in the audit history.
- Program coordinators sign in at `/coordinator/login` with their email and password. The initial account is created from `.env`; signed-in coordinators can create additional coordinator accounts, supervisor accounts, assign supervisors to proposals, and view supervisor-approved student projects. Coordinators can also publish previously completed projects directly.
- Supervisors sign in at `/supervisor/login`, review assigned proposals and their closest existing project matches, record whether a flagged proposal is original or a duplicate, then approve or reject it. They also review completed-project submissions and exchange messages with students. Approving a completed-project submission publishes it to the public project library and makes it visible on the coordinator dashboard.

Student, coordinator, and supervisor passwords are stored as salted scrypt hashes. Login sessions are signed and stored in an HTTP-only, same-site cookie. Use a strong coordinator password and keep `.env` private. Use HTTPS in production; `Secure` is added to the cookie when `NODE_ENV=production`.

## Data model notes

The portal includes the supplied `Student`, `Option`, `Department`, `Project`, and `Supervisor` concepts and adds `profileImage` to `Student`, plus `Proposal`, `Message`, `CompletedProjectSubmission`, and originality-check/history tables for proposal review, completion review, and originality decisions. It stores password hashes for student, coordinator, and supervisor authentication.

The provided draft placed a student registration number on `Option`. Since one program/option is shared by many students, this implementation instead stores `optionCode` on `Student` and relates many students to one option. Proposals are kept separate from completed `Project` records so an unapproved idea does not appear in the project library. `Department` is retained for the institution's department data.

`npm run check` checks the JavaScript syntax. `npm test` runs semantic-similarity and workflow helper tests. `migrations/20261210_add_originality_review.sql` creates the originality tables on new installations; the guarded startup migration upgrades an older `OriginalityMatch` table without dropping data.
