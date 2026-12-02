CREATE TABLE users (
    id            serial PRIMARY KEY,
    email         text NOT NULL UNIQUE,
    name          text NOT NULL,
    role          text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
    password_hash text,
    tier          integer NOT NULL DEFAULT 1,
    score         integer NOT NULL DEFAULT 82,
    created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    token_hash text PRIMARY KEY,
    user_id    integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE otp_codes (
    id         serial PRIMARY KEY,
    email      text NOT NULL,
    code_hash  text NOT NULL,
    expires_at timestamptz NOT NULL,
    attempts   integer NOT NULL DEFAULT 0,
    consumed   boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX otp_email_idx ON otp_codes (email, created_at DESC);

CREATE TABLE orders (
    id                 text PRIMARY KEY,
    customer_email     text NOT NULL,
    status             text NOT NULL,
    order_date         text NOT NULL,
    delivered_date     text,
    total              numeric(10, 2) NOT NULL,
    return_window_days integer NOT NULL,
    eligibility        text NOT NULL,
    phone              text NOT NULL DEFAULT '',
    items              jsonb NOT NULL
);
CREATE INDEX orders_customer_idx ON orders (customer_email);

CREATE TABLE slots (
    id        serial PRIMARY KEY,
    time      timestamptz NOT NULL UNIQUE,
    is_booked boolean NOT NULL DEFAULT false
);

CREATE TABLE tickets (
    id                text PRIMARY KEY,
    order_id          text NOT NULL,
    customer_email    text NOT NULL,
    product_id        text NOT NULL,
    status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'flagged')),
    description       text NOT NULL DEFAULT '',
    ai_analysis       jsonb NOT NULL,
    user_image_data   text NOT NULL DEFAULT '',
    product_image_url text NOT NULL DEFAULT '',
    green_choice      boolean NOT NULL DEFAULT true,
    assigned_slot     timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tickets_status_idx ON tickets (status, created_at DESC);
CREATE INDEX tickets_customer_idx ON tickets (customer_email);
