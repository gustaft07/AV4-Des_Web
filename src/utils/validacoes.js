const AppError = require('./AppError');

// Converte/valida um id vindo de rota ou query (inteiro positivo).
function validarId(valor, nomeCampo = 'id') {
  const texto = String(valor);
  if (!/^\d+$/.test(texto) || Number(texto) <= 0) {
    throw new AppError(`O parâmetro '${nomeCampo}' deve ser um inteiro positivo.`, 400);
  }
  return Number(texto);
}

module.exports = { validarId };
