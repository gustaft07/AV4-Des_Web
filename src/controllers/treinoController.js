const service = require('../services/treinoService');

exports.registrar = async (req, res, next) => {
  try {
    res.status(201).json(await service.registrarTreino(req.body));
  } catch (erro) {
    next(erro);
  }
};

exports.listar = async (req, res, next) => {
  try {
    res.status(200).json(await service.listarTreinos(req.query));
  } catch (erro) {
    next(erro);
  }
};

exports.listarPorJogador = async (req, res, next) => {
  try {
    res.status(200).json(await service.listarTreinosDoJogador(req.params.id, req.query));
  } catch (erro) {
    next(erro);
  }
};

exports.excluir = async (req, res, next) => {
  try {
    res.status(200).json(await service.excluirTreino(req.params.codigo));
  } catch (erro) {
    next(erro);
  }
};
