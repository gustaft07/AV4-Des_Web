// Configuração lida pelo Sequelize CLI (migrations/seeders) e pela aplicação.
// Credenciais SEMPRE via variáveis de ambiente (.env).
require('dotenv').config();

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  // Datas gravadas/lidas em UTC: evita deslocar a "semana" por fuso horário.
  timezone: '+00:00',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
};

module.exports = {
  development: { ...base },
  test: { ...base, database: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test` },
  production: { ...base, logging: false },
};
