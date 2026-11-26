const { Jogador } = require('../models');
const AppError = require('../utils/AppError');
const { validarId } = require('../utils/validacoes');
const { POSICOES } = require('../utils/constantes');

function normalizarPosicao(posicao) {
  return typeof posicao === 'string' ? posicao.trim().toUpperCase() : posicao;
}

async function cadastrarJogador(dados = {}) {
  const nome = typeof dados.nome === 'string' ? dados.nome.trim() : dados.nome;
  // Validações de nome/posição ficam no model (SequelizeValidationError -> 400).
  return Jogador.create({ nome, posicao: normalizarPosicao(dados.posicao), ativo: true });
}

async function listarJogadores(filtros = {}) {
  const where = {};
  if (filtros.posicao !== undefined) {
    const posicao = normalizarPosicao(filtros.posicao);
    if (!POSICOES.includes(posicao)) {
      throw new AppError(`Posição inválida. Use: ${POSICOES.join(', ')}.`, 400);
    }
    where.posicao = posicao;
  }
  if (filtros.ativo !== undefined) {
    if (!['true', 'false'].includes(String(filtros.ativo))) {
      throw new AppError("O filtro 'ativo' deve ser true ou false.", 400);
    }
    where.ativo = String(filtros.ativo) === 'true';
  }
  return Jogador.findAll({ where, order: [['nome', 'ASC']] });
}

async function buscarJogador(id) {
  const jogador = await Jogador.findByPk(validarId(id));
  if (!jogador) throw new AppError('Jogador não encontrado.', 404);
  return jogador;
}

async function atualizarJogador(id, dados = {}) {
  const jogador = await buscarJogador(id);
  const campos = {};
  if (dados.nome !== undefined) campos.nome = typeof dados.nome === 'string' ? dados.nome.trim() : dados.nome;
  if (dados.posicao !== undefined) campos.posicao = normalizarPosicao(dados.posicao);
  if (dados.ativo !== undefined) {
    if (typeof dados.ativo !== 'boolean') throw new AppError("O campo 'ativo' deve ser booleano.", 400);
    campos.ativo = dados.ativo;
  }
  if (Object.keys(campos).length === 0) {
    throw new AppError('Informe ao menos um campo para atualizar: nome, posicao ou ativo.', 400);
  }
  return jogador.update(campos);
}

// Desativação lógica: o histórico de treinos é preservado.
async function desativarJogador(id) {
  const jogador = await buscarJogador(id);
  return jogador.update({ ativo: false });
}

module.exports = { cadastrarJogador, listarJogadores, buscarJogador, atualizarJogador, desativarJogador };
