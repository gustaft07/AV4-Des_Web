const POSICOES = ['G', 'Z', 'M', 'A'];
const NOME_POSICAO = { G: 'Goleiro', Z: 'Zagueiro', M: 'Meio-campista', A: 'Atacante' };

const TIPOS_TREINO = ['F', 'T', 'E'];
const NOME_TIPO = { F: 'Físico', T: 'Técnico', E: 'Estratégico' };
const MULTIPLICADORES = { F: 1.5, T: 1.2, E: 1.0 };

const INTENSIDADE_MIN = 1;
const INTENSIDADE_MAX = 10;
const ALERTA_RISCO = 'RISCO DE SOBRECARGA';

module.exports = {
  POSICOES,
  NOME_POSICAO,
  TIPOS_TREINO,
  NOME_TIPO,
  MULTIPLICADORES,
  INTENSIDADE_MIN,
  INTENSIDADE_MAX,
  ALERTA_RISCO,
};
