const AppError = require('../utils/AppError');
const {
  MULTIPLICADORES,
  TIPOS_TREINO,
  INTENSIDADE_MIN,
  INTENSIDADE_MAX,
} = require('../utils/constantes');

// Regra de negócio reutilizável: carga = (duracaoMin / 10) * intensidade * multiplicador
function calcularCarga(tipo, duracaoMin, intensidade) {
  if (!TIPOS_TREINO.includes(tipo)) {
    throw new AppError(`Tipo de treino inválido. Use: ${TIPOS_TREINO.join(', ')}.`, 400);
  }
  if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) {
    throw new AppError("O campo 'duracaoMin' deve ser um inteiro maior que zero.", 400);
  }
  if (!Number.isInteger(intensidade) || intensidade < INTENSIDADE_MIN || intensidade > INTENSIDADE_MAX) {
    throw new AppError(
      `A intensidade deve ser um inteiro entre ${INTENSIDADE_MIN} e ${INTENSIDADE_MAX}.`,
      400,
    );
  }
  const carga = (duracaoMin / 10) * intensidade * MULTIPLICADORES[tipo];
  return Math.round(carga * 100) / 100; // 2 casas, igual ao DECIMAL(8,2)
}

module.exports = { calcularCarga };
