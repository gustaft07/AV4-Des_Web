const AppError = require('../utils/AppError');

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}

// Handler central: traduz erros em status HTTP SEM vazar detalhes do banco/credenciais.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const corpo = { erro: err.message };
    if (err.detalhes) corpo.detalhes = err.detalhes;
    return res.status(err.status).json(corpo);
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  // UniqueConstraintError herda de ValidationError: verificar primeiro.
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ erro: 'Registro duplicado.' });
  }
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ erro: 'Dados inválidos.', detalhes: err.errors.map((e) => e.message) });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ erro: 'Operação viola o vínculo entre registros.' });
  }
  // Apenas nome/mensagem no log do servidor; o cliente recebe mensagem genérica.
  console.error(`[erro] ${err.name}: ${err.message}`);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { errorHandler, rotaNaoEncontrada };
