'use strict';
const { jogadores, treinos } = require('../data/massaDeTeste');
const { calcularCarga } = require('../services/cargaService');

module.exports = {
  async up(queryInterface) {
    const agora = new Date();
    await queryInterface.bulkInsert(
      'jogadores',
      jogadores.map((j) => ({ ...j, createdAt: agora, updatedAt: agora })),
    );
    await queryInterface.bulkInsert(
      'treinos',
      treinos.map((t) => ({
        ...t,
        dataTreino: new Date(t.dataTreino),
        carga: calcularCarga(t.tipo, t.duracaoMin, t.intensidade), // mesma regra de negócio da API
        createdAt: agora,
        updatedAt: agora,
      })),
    );
  },

  async down(queryInterface) {
    // Ordem inversa por causa da FK (treinos -> jogadores)
    await queryInterface.bulkDelete('treinos', null, {});
    await queryInterface.bulkDelete('jogadores', null, {});
  },
};
