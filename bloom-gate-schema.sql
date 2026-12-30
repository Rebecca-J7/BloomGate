CREATE EXTENSION IF NONE EXISTS vector;

CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email         text NOT NULL UNIQUE,
    name          text NOT NULL,
    major         text,
    grad_year     int,
    created_at    timestamptz NOT NULL DEFAULT now()
)

CREATE TABLE opportunities (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    posted_by     uuid REFERENCES users(id) ON DELETE SET NULL,
    kind          text NOT NULL CHECK (kind IN
    ('internship', 'job', 'scholarship', 'fellowship', 'other')),
    title         text NOT NULL,
    description   text,
    url           text NOT NULL,
    canonical_url   text NOT NULL UNIQUE, -- duplicate check
    eligibility    text,
    deadline      timestamptz, -- garden stage derived from time
    status        text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden')),
    previous_cycle  uuid REFERENCES opportunities(id),
    embedding     vector(1536), -- near-duplicates
    created_at    timestamptz NOT NULL DEFAULT now(),
    
);

CREATE INDEX ON opprtunities (deadline) WHERE status = 'published';

CREATE TABLE tags (
    id serial PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREEATE TABLE opportunity_tags (
    opportunity_id uuid REFERENCES opportunities(id) ON DELETE CASCADE,
    tag_id         int REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (opportunity_id, tag_id)
);

CREATE TABLE user_interests (
    user_id uuid REFERENCES users(id) ON DELETE CASCADE,
    tag_id  int REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, tag_id)
);


-- One row per person per opportunity
CREATE TABLE saves (
    user_id        uuid REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id uuid REFERENCES opportunities(id) ON DELETE CASCADE,
    applied_at     timestamptz,
    remind_at    timestamptz,
    reminded_at    timestamptz,
    created_at     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, opportunity_id)
);

-- Link extaction: keeps raw output so accuracy is measured
CREATE TABLE extraction_jobs (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id uuid NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    state        text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'running', 'done', 'failed')),
    attempts     int NOT NULL DEFAULT 0,
    extracted    jsonb,
    corrected       jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),
);