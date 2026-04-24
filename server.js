import Fastify from 'fastify';
import cors from '@fastify/cors';
import pg from 'pg';

const { Pool } = pg;
const fastify = Fastify({ logger: true });

// Configuração do CORS - Essencial para o Front-end acessar o Back-end
await fastify.register(cors, { origin: '*' });

// Pool de Conexão com Postgres
const pool = new Pool({
    user: 'postgres',
    password: 'senai',
    host: 'localhost',
    database: 'familia',
    port: 5432,
});

// --- ROTAS DO FORMULÁRIO ---

// Criar Formulário
fastify.post('/formularios', async (request, reply) => {
    const { titulo, aluno_nome } = request.body;
    const result = await pool.query(
        'INSERT INTO formularios (titulo, aluno_nome) VALUES ($1, $2) RETURNING *',
        [titulo, aluno_nome]
    );
    return result.rows[0];
});

// Listar Formulários
fastify.get('/formularios', async (request, reply) => {
    const result = await pool.query('SELECT * FROM formularios');
    return result.rows;
});

// --- ROTAS DAS QUESTÕES ---

// Criar Questão vinculada ao Formulário
fastify.post('/questoes', async (request, reply) => {
    const { formulario_id, enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d, correta } = request.body;
    const result = await pool.query(
        'INSERT INTO questoes (formulario_id, enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d, correta) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [formulario_id, enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d, correta.toUpperCase()]
    );
    return result.rows[0];
});

// Listar Questões de um Formulário
fastify.get('/formularios/:id/questoes', async (request, reply) => {
    const { id } = request.params;
    const { rows } = await pool.query('SELECT id, enunciado, alternativa_a, alternativa_b, alternativa_c, alternativa_d FROM questoes WHERE formulario_id = $1', [id]);
    return rows;
});

// --- LÓGICA DA TENTATIVA E RANKING ---

// Responder Formulário (Processar Tentativa)
fastify.post('/tentativas', async (request, reply) => {
    const { formulario_id, visitante_nome, respostas } = request.body; 
    // respostas esperado: [{ questao_id: 1, escolha: 'A' }, ...]

    const questoes = await pool.query('SELECT id, correta FROM questoes WHERE formulario_id = $1', [formulario_id]);
    
    let acertos = 0;
    questoes.rows.forEach(q => {
        const respostaUser = respostas.find(r => r.questao_id === q.id);
        if (respostaUser && respostaUser.escolha.toUpperCase() === q.correta) {
            acertos++;
        }
    });

    const novaTentativa = await pool.query(
        'INSERT INTO tentativas (formulario_id, visitante_nome, acertos) VALUES ($1, $2, $3) RETURNING *',
        [formulario_id, visitante_nome, acertos]
    );

    return novaTentativa.rows[0];
});

// Ver Ranking de um Formulário
fastify.get('/ranking/:formulario_id', async (request) => {
    const { formulario_id } = request.params;
    const result = await pool.query(
        'SELECT visitante_nome, acertos FROM tentativas WHERE formulario_id = $1 ORDER BY acertos DESC',
        [formulario_id]
    );
    return result.rows;
});

// Inicialização do Servidor
const start = async () => {
    await fastify.listen({ port: 3000 });
    console.log("🚀 Servidor rodando em http://localhost:3000");
};

start();