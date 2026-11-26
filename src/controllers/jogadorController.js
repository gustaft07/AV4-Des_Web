const service = require('../services/jogadorService');

exports.cadastrar = async (req, res, next) => {
  try {
    res.status(201).json(await service.cadastrarJogador(req.body));
  } catch (erro) {
    next(erro);
  }
};

exports.listar = async (req, res, next) => {
  try {
    res.status(200).json(await service.listarJogadores(req.query));
  } catch (erro) {
    next(erro);
  }
};

exports.consultar = async (req, res, next) => {
  try {
    res.status(200).json(await service.buscarJogador(req.params.id));
  } catch (erro) {
    next(erro);
  }
};

exports.atualizar = async (req, res, next) => {
  try {
    res.status(200).json(await service.atualizarJogador(req.params.id, req.body));
  } catch (erro) {
    next(erro);
  }
};

exports.desativar = async (req, res, next) => {
  try {
    const jogador = await service.desativarJogador(req.params.id);
    res.status(200).json({ mensagem: 'Jogador desativado. Histórico de treinos preservado.', jogador });
  } catch (erro) {
    next(erro);
  }
};
