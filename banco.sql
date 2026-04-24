CREATE TABLE formularios (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT
);

CREATE TABLE questoes (
    id SERIAL PRIMARY KEY,
    formulario_id INTEGER REFERENCES formularios(id) ON DELETE CASCADE,
    enunciado TEXT NOT NULL,
    opcao_correta CHAR(1) NOT NULL,
    peso INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE resultados (
    id SERIAL PRIMARY KEY,
    formulario_id INTEGER REFERENCES formularios(id),
    nome_usuario VARCHAR(255) NOT NULL,
    pontuacao_final DECIMAL(5,2) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO formularios (titulo, descricao) VALUES ('Conhecimentos Gerais', 'Teste seus conhecimentos básicos');

INSERT INTO questoes (formulario_id, enunciado, opcao_correta, peso) VALUES 
(1, 'Qual a capital da França?', 'B', 10),
(1, 'Quanto é 2+2?', 'A', 5);