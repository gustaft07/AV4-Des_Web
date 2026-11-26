const { POSICOES } = require('../utils/constantes');

module.exports = (sequelize, DataTypes) => {
  const Jogador = sequelize.define(
    'Jogador',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nome: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notNull: { msg: "O campo 'nome' é obrigatório." },
          notEmpty: { msg: "O campo 'nome' não pode ser vazio." },
        },
      },
      posicao: {
        type: DataTypes.ENUM(...POSICOES),
        allowNull: false,
        validate: {
          notNull: { msg: "O campo 'posicao' é obrigatório." },
          isIn: { args: [POSICOES], msg: `Posição inválida. Use: ${POSICOES.join(', ')}.` },
        },
      },
      // Desativar NÃO apaga histórico: apenas ativo = false.
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'jogadores', timestamps: true },
  );

  Jogador.associate = (models) => {
    Jogador.hasMany(models.Treino, {
      foreignKey: 'jogadorId',
      as: 'treinos',
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    });
  };

  return Jogador;
};
