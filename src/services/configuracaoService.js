const { Configuracao } = require('../models');
const AppError = require('../utils/AppError');
const { parseDataHora } = require('../utils/datas');

// Decisão: existe um único registro "vigente" (o mais recente). PUT atualiza esse registro.
async function obterConfiguracao() {
  const configuracao = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (!configuracao) {
    throw new AppError('Limite semanal ainda não configurado. Use PUT /configuracao.', 404);
  }
  return configuracao;
}

async function atualizarConfiguracao(dados = {}) {
  const { cargaMaximaSemanal, dataVigencia } = dados;
  if (typeof cargaMaximaSemanal !== 'number' || !Number.isFinite(cargaMaximaSemanal) || cargaMaximaSemanal <= 0) {
    throw new AppError("O campo 'cargaMaximaSemanal' deve ser um número maior que zero.", 400);
  }
  let vigencia;
  if (dataVigencia !== undefined && dataVigencia !== null) {
    vigencia = parseDataHora(dataVigencia);
    if (!vigencia) throw new AppError("O campo 'dataVigencia' deve estar no formato YYYY-MM-DD.", 400);
  }

  const existente = await Configuracao.findOne({ order: [['id', 'DESC']] });
  if (existente) {
    const campos = { cargaMaximaSemanal };
    if (dataVigencia !== undefined) campos.dataVigencia = vigencia ?? null;
    return { configuracao: await existente.update(campos), criada: false };
  }
  const configuracao = await Configuracao.create({ cargaMaximaSemanal, dataVigencia: vigencia ?? null });
  return { configuracao, criada: true };
}

module.exports = { obterConfiguracao, atualizarConfiguracao };
