-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.questions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  topic_id uuid,
  question_text text NOT NULL,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_option character CHECK (correct_option = ANY (ARRAY['a'::bpchar, 'b'::bpchar, 'c'::bpchar, 'd'::bpchar])),
  pool_index integer,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT questions_pkey PRIMARY KEY (id),
  CONSTRAINT questions_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topics(id)
);
CREATE TABLE public.subjects (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT subjects_pkey PRIMARY KEY (id)
);
CREATE TABLE public.topic_prerequisites (
  topic_id uuid NOT NULL,
  prerequisite_topic_id uuid NOT NULL,
  CONSTRAINT topic_prerequisites_pkey PRIMARY KEY (topic_id, prerequisite_topic_id),
  CONSTRAINT topic_prerequisites_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topics(id),
  CONSTRAINT topic_prerequisites_prerequisite_topic_id_fkey FOREIGN KEY (prerequisite_topic_id) REFERENCES public.topics(id)
);
CREATE TABLE public.topics (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id uuid,
  name text NOT NULL,
  summary text,
  difficulty integer CHECK (difficulty = ANY (ARRAY[1, 2, 3])),
  created_at timestamp with time zone DEFAULT now(),
  order_index integer,
  CONSTRAINT topics_pkey PRIMARY KEY (id),
  CONSTRAINT topics_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id)
);
CREATE TABLE public.user_attempts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  topic_id uuid,
  score double precision,
  questions_attempted integer,
  questions_correct integer,
  attempt_type text CHECK (attempt_type = ANY (ARRAY['first_study'::text, 'review'::text])),
  attempted_at timestamp with time zone DEFAULT now(),
  CONSTRAINT user_attempts_pkey PRIMARY KEY (id),
  CONSTRAINT user_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT user_attempts_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topics(id)
);
CREATE TABLE public.user_topics (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  topic_id uuid,
  status text DEFAULT 'LOCKED'::text CHECK (status = ANY (ARRAY['LOCKED'::text, 'UNLOCKED'::text, 'STUDIED'::text, 'REVIEWING'::text])),
  retention_score double precision DEFAULT 0,
  last_score double precision DEFAULT 0,
  last_reviewed_at timestamp with time zone,
  next_review_at timestamp with time zone,
  review_count integer DEFAULT 0,
  last_pool_index integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT user_topics_pkey PRIMARY KEY (id),
  CONSTRAINT user_topics_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT user_topics_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES public.topics(id)
);
CREATE TABLE public.users (
  id uuid NOT NULL,
  name text,
  email text,
  streak integer DEFAULT 0,
  total_topics_studied integer DEFAULT 0,
  last_active_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);