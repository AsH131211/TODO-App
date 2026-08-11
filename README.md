# AetherTasks — Premium Next.js & Supabase Task Workspace

AetherTasks is a visually stunning, responsive, and secure task workspace built with Next.js (App Router, TypeScript) and Supabase (Auth and Database storage). It features a modern dark mode design with glassmorphism aesthetics, secure user-isolated lists, and instant optimistic UI interactions.

---

## 🌟 Key Features

*   **Premium Glassmorphic Design:** Sleek, high-end dark theme utilizing backdrop filters, custom input glow states, smooth transitions, and distinct priority-colored badges.
*   **Secure Authentication (Supabase Auth):** Safe signup and login portal with email verification and callback session exchange.
*   **User Isolation (Row-Level Security):** Secured Postgres schema where RLS policies ensure users can only create, view, modify, and delete their own tasks.
*   **Responsive Dashboard:** Mobile-first layout with instant statistical summaries (Total, Completed, and Pending counters).
*   **Advanced Task Metadata:** Categorize tasks (Work, Personal, Urgent, Finance, Wellness) and assign priority levels (`low`, `medium`, `high`).
*   **Interactive Search & Filters:** Instantly search through task titles and filter items by state (All, Active, Completed).
*   **Fluid Optimistic UX:** Checkboxes, additions, and deletions update the UI immediately without waiting for server responses, with automatic rollback protection on failure.

---

## 🚀 Getting Started

Follow these steps to run the application on your local machine:

### 1. Database Setup (Supabase)
1. Go to your [Supabase Dashboard](https://supabase.com/).
2. Create or open your project, navigate to the **SQL Editor** tab from the left sidebar, and click **New Query**.
3. Copy the entire contents of the SQL script from [supabase/schema.sql](supabase/schema.sql) and paste it into the editor.
4. Click **Run** to generate the `todos` table, configure indexes, and apply the RLS policies.

### 2. Environment Configuration
1. Rename the template environment file in the root folder:
   ```bash
   cp .env.local.example .env.local
   ```
2. Open `.env.local` and enter your project's Supabase credentials (found in the Supabase Dashboard under Project Settings > API):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
   ```
   *Note: The application supports both standard `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` environment variables.*

### 3. Installation & Run
1. Install the project dependencies:
   ```bash
   npm install
   ```
2. Start the local Next.js development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the workspace.

---

## 🏗️ Architecture & Conventions

*   **Supabase Client Integrations:** Built utilizing `@supabase/ssr` to ensure user sessions are synced via HTTP cookies across client components, server actions, and middleware.
*   **Next.js 16.3+ Proxy Router:** Leverages the modern Next.js `proxy.ts` system (formerly middleware) in [src/proxy.ts](src/proxy.ts) to automatically intercept requests and refresh expired user tokens on the fly.
*   **Server Actions:** Database mutations (adding, updating, deleting todos) are handled securely on the server side via standard Next.js Server Actions in [src/app/actions.ts](src/app/actions.ts).
*   **Database Performance:** The database schema is optimized using composite indexes:
    - `idx_todos_user_id` indexes the foreign key.
    - `idx_todos_user_id_is_completed` speeds up filtration queries on task completion states per user.

---

## 🛠️ Production Commands

*   `npm run dev` — Starts the local dev server..
*   `npm run build` — Compiles and builds the production Next.js application.
*   `npm run lint` — Runs ESLint checks.
*   `npm start` — Boots up the built production server.
