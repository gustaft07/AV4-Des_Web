'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('treinos', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      codigo: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      jogadorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'jogadores', key: 'id' },
        // RESTRICT: nunca apagar jogador com histórico (desativar = ativo false).
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      dataTreino: { type: Sequelize.DATE, allowNull: false },
      tipo: { type: Sequelize.ENUM('F', 'T', 'E'), allowNull: false },
      duracaoMin: { type: Sequelize.INTEGER, allowNull: false },
      intensidade: { type: Sequelize.INTEGER, allowNull: false },
      carga: { type: Sequelize.DECIMAL(8, 2), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    // Consultas semanais filtram por data e agrupam por jogador.
    await queryInterface.addIndex('treinos', ['dataTreino'], { name: 'idx_treinos_data' });
    await queryInterface.addIndex('treinos', ['jogadorId', 'dataTreino'], { name: 'idx_treinos_jogador_data' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('treinos');
  },
};
