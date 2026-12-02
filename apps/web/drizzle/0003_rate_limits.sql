-- Shared rate-limit counters, so limits hold across restarts and several servers.
CREATE TABLE rate_limits (
    key text PRIMARY KEY,
    count integer NOT NULL DEFAULT 0,
    reset_at timestamptz NOT NULL
);
