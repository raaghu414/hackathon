-- Hindsight AI - Database Schema
-- Run this in your Supabase SQL Editor

-- Enable Vector extension
create extension if not exists vector;

-- Table for conversation metadata
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  title text default 'New Conversation',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Table for chat messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  role text check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamp with time zone default now(),
  feedback_score integer default 0, -- 1 for good, -1 for bad
  feedback_text text -- optional user comment on why it was bad
);

-- Table for Hindsight Lessons (Self-Improvement)
create table if not exists hindsight_lessons (
  id uuid primary key default gen_random_uuid(),
  source_message_id uuid references messages(id) on delete cascade,
  problem text not null,
  correction text not null,
  lesson_learned text not null,
  embedding vector(1536), -- For text-embedding-3-small
  created_at timestamp with time zone default now()
);

-- Index for vector search
create index on hindsight_lessons using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Function for similarity search
create or replace function match_hindsight_lessons (
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  problem text,
  correction text,
  lesson_learned text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    hindsight_lessons.id,
    hindsight_lessons.problem,
    hindsight_lessons.correction,
    hindsight_lessons.lesson_learned,
    1 - (hindsight_lessons.embedding <=> query_embedding) as similarity
  from hindsight_lessons
  where 1 - (hindsight_lessons.embedding <=> query_embedding) > match_threshold
  order by hindsight_lessons.embedding <=> query_embedding
  limit match_count;
end;
$$;
