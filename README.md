# Guinness Digital & AI Academy — Stage 3B

Stage 3B adds the first working lesson-content experience to the Stage 3A prototype.

## Run locally

```bash
npm install
cp .env.example .env.local
npx prisma generate
npm run dev
```

Open http://localhost:3000.

## Add lesson content

1. Open **Academy admin**.
2. Select **Edit** on a course (or create a new course).
3. Add/edit lesson titles under Course modules.
4. Under **Lesson content**, add written notes, a video URL, and an optional resource name + URL for each lesson.
5. Save draft or publish.
6. Open the course from Explore courses to test the learner experience.

## Supported video sources

- Direct MP4 or other browser-supported video URL (HTML5 video player).
- YouTube watch/share URLs (privacy-enhanced YouTube embed).
- Vimeo video URLs.

Use only company-approved and access-controlled media URLs. A URL must be reachable by the learner's browser. This stage does not upload or host media files; approved storage integration is a later deployment task.

## Lesson progress

Learners can enrol, navigate lessons, mark a lesson complete, and see course-level lesson progress. Course content and lesson progress are saved in browser localStorage for this prototype. They are not shared across devices or employees and are not yet written to PostgreSQL.

## Prototype limitations

- No production authentication or server-enforced administrator permissions yet.
- No direct video/document file upload; use approved hosted URLs.
- No shared database persistence yet.
- Completion is learner-marked, not automatically inferred from video watch time.
- Do not enter confidential company information or upload internal materials until Guinness IT approves the hosting and storage environment.
