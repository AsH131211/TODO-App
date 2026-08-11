-- Supabase Todo App Database Schema
-- Run this in your Supabase Project's SQL Editor to set up the database tables and security policies.

-- Create todos table
create table if not exists public.todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid default auth.uid() references auth.users(id) on delete cascade not null,
  title text not null,
  is_completed boolean default false not null,
  priority text default 'medium' not null check (priority in ('low', 'medium', 'high')),
  category text default 'General' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.todos enable row level security;

-- Row Level Security (RLS) Policies
-- 1. SELECT policy: Users can only see their own todos
create policy "Users can select their own todos"
  on public.todos for select
  to authenticated
  using ( (select auth.uid()) = user_id );

-- 2. INSERT policy: Users can only insert todos for themselves
create policy "Users can insert their own todos"
  on public.todos for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

-- 3. UPDATE policy: Users can only update their own todos, and cannot change user_id ownership
create policy "Users can update their own todos"
  on public.todos for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- 4. DELETE policy: Users can only delete their own todos
create policy "Users can delete their own todos"
  on public.todos for delete
  to authenticated
  using ( (select auth.uid()) = user_id );

-- Query Performance Optimization Indexes
-- Index user_id since it is a foreign key used in all query filters and joins
create index if not exists idx_todos_user_id on public.todos (user_id);

-- Composite index for filtering todos by completion status per user
create index if not exists idx_todos_user_id_is_completed on public.todos (user_id, is_completed);
