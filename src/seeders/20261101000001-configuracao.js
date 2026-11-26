'use strict';
const { LIMITE_TESTE } = require('../data/massaDeTeste');

module.exports = {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert('configuracoes', [
      {
        id: 1,
        cargaMaximaSemanal: LIMITE_TESTE,
        dataVigencia: new Date('2026-10-01T00:00:00Z'),
        createdAt: agora,
        updatedAt: agora,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('configuracoes', null, {});
  },
};
