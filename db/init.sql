-- Hermes — banco mínimo desta entrega.
-- O login do front é mock (usuários em web/src/app/auth/mock-users.ts),
-- por isso NÃO há senha nesta tabela. Quando a autenticação real entrar,
-- adicione password_hash (bcrypt/argon2) e nunca guarde senha em texto puro.
CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    nome        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    perfil      TEXT NOT NULL CHECK (perfil IN ('admin', 'gestor', 'catalogador', 'leitor')),
    ativo       BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO users (nome, email, perfil, ativo) VALUES
    ('Eliel Câmara', 'admin@hermes.local', 'admin', TRUE),
    ('Gestor do Acervo', 'gestor@hermes.local', 'gestor', TRUE),
    ('Operador Catalogador', 'catalogador@hermes.local', 'catalogador', TRUE),
    ('Leitor Analista', 'leitor@hermes.local', 'leitor', TRUE)
ON CONFLICT (email) DO NOTHING;
