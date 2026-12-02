CREATE TABLE roles (
    id SMALLINT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO roles (id, name) VALUES
    (1, 'asesor'),
    (2, 'administrador');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX ux_users_single_administrator
    ON users ((role_id))
    WHERE role_id = 2;

ALTER TABLE prospects
    ADD COLUMN owner_id UUID NULL REFERENCES users(id) ON DELETE RESTRICT;

ALTER TABLE quotes
    ADD COLUMN owner_id UUID NULL REFERENCES users(id) ON DELETE RESTRICT;

DO $$
DECLARE
    admin_role_id SMALLINT;
    administrator_id UUID;
    administrator_name TEXT := '${ADMIN_NAME}';
    administrator_email TEXT := '${ADMIN_EMAIL}';
    administrator_password_hash TEXT := '${ADMIN_PASSWORD_HASH}';
BEGIN
    IF btrim(administrator_name) = '' THEN
        RAISE EXCEPTION 'ADMIN_NAME is required';
    END IF;

    IF btrim(administrator_email) = '' THEN
        RAISE EXCEPTION 'ADMIN_EMAIL is required';
    END IF;

    IF administrator_password_hash NOT LIKE '$2%' OR length(administrator_password_hash) < 60 THEN
        RAISE EXCEPTION 'ADMIN_PASSWORD_HASH must be a bcrypt hash';
    END IF;

    IF administrator_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
        RAISE EXCEPTION 'ADMIN_EMAIL must have a valid email format';
    END IF;

    SELECT id INTO admin_role_id
    FROM roles
    WHERE name = 'administrador';

    INSERT INTO users (
        role_id,
        full_name,
        email,
        password_hash,
        active
    )
    VALUES (
        admin_role_id,
        administrator_name,
        lower(administrator_email),
        administrator_password_hash,
        TRUE
    )
    ON CONFLICT (email) DO UPDATE
    SET role_id = EXCLUDED.role_id,
        full_name = EXCLUDED.full_name,
        password_hash = EXCLUDED.password_hash,
        active = TRUE,
        updated_at = NOW()
    RETURNING id INTO administrator_id;

    UPDATE prospects
    SET owner_id = administrator_id
    WHERE owner_id IS NULL;

    UPDATE quotes
    SET owner_id = administrator_id
    WHERE owner_id IS NULL;
END;
$$;

CREATE INDEX idx_prospects_owner_id
    ON prospects (owner_id);

CREATE INDEX idx_quotes_owner_id
    ON quotes (owner_id);
