-- V3__add_refresh_tokens.sql
-- Refresh token persistence for rotation and revocation

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    token_hash VARCHAR(128) NOT NULL,
    family_id VARCHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    replaced_by_token_hash VARCHAR(128) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT uk_refresh_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_refresh_admin FOREIGN KEY (admin_id) REFERENCES admins (id) ON DELETE CASCADE
);

CREATE INDEX idx_refresh_admin ON refresh_tokens (admin_id, revoked);
CREATE INDEX idx_refresh_family ON refresh_tokens (family_id);
