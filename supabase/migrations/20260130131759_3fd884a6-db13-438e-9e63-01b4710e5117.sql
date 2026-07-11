-- Create difficulty enum
CREATE TYPE public.problem_difficulty AS ENUM ('easy', 'medium', 'hard');

-- Create category enum
CREATE TYPE public.problem_category AS ENUM ('arrays', 'strings', 'linked-lists', 'trees', 'graphs', 'dynamic-programming', 'sorting', 'searching', 'stack-queue', 'recursion', 'math', 'bit-manipulation', 'hash-table', 'two-pointers', 'sliding-window');

-- Problems table
CREATE TABLE public.problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  difficulty problem_difficulty NOT NULL,
  category problem_category NOT NULL,
  description TEXT NOT NULL,
  examples TEXT NOT NULL,
  constraints_text TEXT,
  starter_code TEXT NOT NULL,
  solution TEXT NOT NULL,
  hints TEXT[] DEFAULT '{}',
  acceptance_rate DECIMAL(5,2) DEFAULT 0,
  companies TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;

-- Allow public read access to problems
CREATE POLICY "Anyone can view problems" ON public.problems
  FOR SELECT USING (true);