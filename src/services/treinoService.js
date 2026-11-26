const { Op } = require('sequelize');
const { Treino, Jogador } = require('../models');
const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validacoes');
const { parseDataHora, parseDataISO, fimDoDia } = require('../utils/datas');
const { TIPOS_TREINO } = require('../utils/constantes');
const { calcularCarga } = require('./cargaService');

const INCLUDE_JOGADOR = { model: Jogador, as: 'jogador', attributes: ['id', 'nome', 'posicao', 'ativo'] };

async function registrarTreino(dados = {}) {
  const { codigo, jogadorId, dataTreino, tipo, duracaoMin, intensidade } = dados;

  // 1) Validação de entrada -> 400
  if (typeof codigo !== 'string' || codigo.trim() === '') {
    throw new AppError("O campo 'codigo' é obrigatório.", 400);
  }
  if (!Number.isInteger(jogadorId) || jogadorId <= 0) {
    throw new AppError("O campo 'jogadorId' deve ser um inteiro positivo.", 400);
  }
  const data = parseDataHora(dataTreino);
  if (!data) {
    throw new AppError("O campo 'dataTreino' deve estar no formato YYYY-MM-DD ou ISO 8601.", 400);
  }
  const tipoNormalizado = typeof tipo === 'string' ? tipo.trim().toUpperCase() : tipo;
  const carga = calcularCarga(tipoNormalizado, duracaoMin, intensidade); // valida tipo, duração e intensidade

  // 2) Regras de existência/estado
  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) throw new AppError('Jogador não encontrado.', 404);
  if (!jogador.ativo) throw new AppError('Jogador inativo: não é possível registrar treinos.', 409);

  // 3) Código único -> 409
  const codigoLimpo = codigo.trim();
  const existente = await Treino.findOne({ where: { codigo: codigoLimpo } });
  if (existente) throw new AppError(`Já existe um treino com o código '${codigoLimpo}'.`, 409);

  const treino = await Treino.create({
    codigo: codigoLimpo,
    jogadorId,
    dataTreino: data,
    tipo: tipoNormalizado,
    duracaoMin,
    intensidade,
    carga,
  });
  return Treino.findByPk(treino.id, { include: [INCLUDE_JOGADOR] });
}

async function listarTreinos(filtros = {}) {
  const where = {};

  if (filtros.jogadorId !== undefined) where.jogadorId = validarId(filtros.jogadorId, 'jogadorId');

  if (filtros.tipo !== undefined) {
    const tipo = typeof filtros.tipo === 'string' ? filtros.tipo.trim().toUpperCase() : filtros.tipo;
    if (!TIPOS_TREINO.includes(tipo)) {
      throw new AppError(`Tipo inválido. Use: ${TIPOS_TREINO.join(', ')}.`, 400);
    }
    where.tipo = tipo;
  }

  const inicio = filtros.dataInicio !== undefined ? parseDataISO(filtros.dataInicio) : undefined;
  const fim = filtros.dataFim !== undefined ? parseDataISO(filtros.dataFim) : undefined;
  if (inicio === null) throw new AppError("O filtro 'dataInicio' deve estar no formato YYYY-MM-DD.", 400);
  if (fim === null) throw new AppError("O filtro 'dataFim' deve estar no formato YYYY-MM-DD.", 400);
  if (inicio && fim) {
    if (inicio > fim) throw new AppError("'dataInicio' não pode ser posterior a 'dataFim'.", 400);
    where.dataTreino = { [Op.between]: [inicio, fimDoDia(fim)] };
  } else if (inicio) {
    where.dataTreino = { [Op.gte]: inicio };
  } else if (fim) {
    where.dataTreino = { [Op.lte]: fimDoDia(fim) };
  }

  return Treino.findAll({
    where,
    include: [INCLUDE_JOGADOR],
    order: [['dataTreino', 'DESC'], ['id', 'DESC']],
  });
}

async function listarTreinosDoJogador(id, filtros = {}) {
  const jogadorId = validarId(id);
  const jogador = await Jogador.findByPk(jogadorId);
  if (!jogador) throw new AppError('Jogador não encontrado.', 404);
  return listarTreinos({ ...filtros, jogadorId });
}

async function excluirTreino(codigo) {
  const treino = await Treino.findOne({ where: { codigo } });
  if (!treino) throw new AppError(`Treino '${codigo}' não encontrado.`, 404);
  await treino.destroy();
  return { mensagem: 'Treino excluído com sucesso.', codigo };
}

module.exports = { registrarTreino, listarTreinos, listarTreinosDoJogador, excluirTreino, calcularCarga };
