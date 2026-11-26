const service = require('../services/configuracaoService');

exports.consultar = async (req, res, next) => {
  try {
    res.status(200).json(await service.obterConfiguracao());
  } catch (erro) {
    next(erro);
  }
};

exports.atualizar = async (req, res, next) => {
  try {
    const { configuracao, criada } = await service.atualizarConfiguracao(req.body);
    res.status(criada ? 201 : 200).json(configuracao);
  } catch (erro) {
    next(erro);
  }
};
