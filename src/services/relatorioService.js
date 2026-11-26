const { Op, fn, col } = require('sequelize');
const { Treino, Jogador, Configuracao } = require('../models');
const AppError = require('../utils/AppError');
const { parseDataISO, intervaloSemana } = require('../utils/datas');
const { consolidarRelatorio } = require('./relatorioConsolidacao');

async function gerarRelatorioSemanal(data) {
  if (!data) throw new AppError("O parâmetro 'data' é obrigatório (formato YYYY-MM-DD).", 400);
  const referencia = parseDataISO(data);
  if (!referencia) throw new AppError("O parâmetro 'data' deve ser uma data válida no formato YYYY-MM-DD.", 400);

  const configuracao = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!configuracao) {
    throw new AppError('Limite semanal não configurado. Use PUT /configuracao antes de gerar o relatório.', 409);
  }

  // Semana de referência: segunda 00:00:00.000 -> domingo 23:59:59.999 (UTC)
  const { inicio, fim } = intervaloSemana(referencia);
  const where = { dataTreino: { [Op.between]: [inicio, fim] } };

  const [totalTreinos, linhasJogador, linhasTipo, linhasPosicao] = await Promise.all([
    // count
    Treino.count({ where }),

    // include + where + group + sum/count: carga semanal e nº de treinos por jogador
    Treino.findAll({
      attributes: [
        'jogadorId',
        [fn('SUM', col('Treino.carga')), 'cargaSemanal'],
        [fn('COUNT', col('Treino.id')), 'totalTreinos'],
      ],
      where,
      include: [{ model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'] }],
      group: ['Treino.jogadorId', 'jogador.id', 'jogador.nome', 'jogador.posicao', 'jogador.ativo'],
      raw: true,
      nest: true,
    }),

    // group por tipo: média/total/quantidade de sessões
    Treino.findAll({
      attributes: [
        'tipo',
        [fn('COUNT', col('Treino.id')), 'totalTreinos'],
        [fn('SUM', col('Treino.carga')), 'cargaTotal'],
        [fn('AVG', col('Treino.carga')), 'cargaMedia'],
      ],
      where,
      group: ['Treino.tipo'],
      raw: true,
    }),

    // include + group por posição do jogador
    Treino.findAll({
      attributes: [
        [col('jogador.posicao'), 'posicao'],
        [fn('COUNT', col('Treino.id')), 'totalTreinos'],
        [fn('AVG', col('Treino.carga')), 'cargaMedia'],
      ],
      where,
      include: [{ model: Jogador, as: 'jogador', attributes: [] }],
      group: ['jogador.posicao'],
      raw: true,
    }),
  ]);

  return consolidarRelatorio({
    referencia: data,
    inicio,
    fim,
    limite: configuracao.cargaMaximaSemanal,
    totalTreinos,
    linhasJogador,
    linhasTipo,
    linhasPosicao,
  });
}

module.exports = { gerarRelatorioSemanal };
