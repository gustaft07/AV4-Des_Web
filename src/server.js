require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT) || 3000;

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('Conexão com o banco de dados estabelecida.');
  } catch (erro) {
    // Não imprime host/usuário/senha: apenas o tipo do erro.
    console.error(`Falha ao conectar no banco de dados (${erro.name}). Verifique o .env e se o MySQL está ativo.`);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`API rodando em http://localhost:${PORT} | Swagger: http://localhost:${PORT}/api-docs`);
  });
}

iniciar();
