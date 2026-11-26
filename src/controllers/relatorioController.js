const service = require('../services/relatorioService');

exports.semanal = async (req, res, next) => {
  try {
    res.status(200).json(await service.gerarRelatorioSemanal(req.query.data));
  } catch (erro) {
    next(erro);
  }
};
