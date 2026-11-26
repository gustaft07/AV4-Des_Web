const { TIPOS_TREINO, INTENSIDADE_MIN, INTENSIDADE_MAX } = require('../utils/constantes');

module.exports = (sequelize, DataTypes) => {
  const Treino = sequelize.define(
    'Treino',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      codigo: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
        validate: {
          notNull: { msg: "O campo 'codigo' é obrigatório." },
          notEmpty: { msg: "O campo 'codigo' não pode ser vazio." },
        },
      },
      jogadorId: { type: DataTypes.INTEGER, allowNull: false },
      dataTreino: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: { isDate: { msg: "O campo 'dataTreino' deve ser uma data válida." } },
      },
      tipo: {
        type: DataTypes.ENUM(...TIPOS_TREINO),
        allowNull: false,
        validate: { isIn: { args: [TIPOS_TREINO], msg: `Tipo inválido. Use: ${TIPOS_TREINO.join(', ')}.` } },
      },
      duracaoMin: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: "O campo 'duracaoMin' deve ser inteiro." },
          min: { args: [1], msg: "O campo 'duracaoMin' deve ser maior que zero." },
        },
      },
      intensidade: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: "O campo 'intensidade' deve ser inteiro." },
          min: { args: [INTENSIDADE_MIN], msg: `A intensidade deve estar entre ${INTENSIDADE_MIN} e ${INTENSIDADE_MAX}.` },
          max: { args: [INTENSIDADE_MAX], msg: `A intensidade deve estar entre ${INTENSIDADE_MIN} e ${INTENSIDADE_MAX}.` },
        },
      },
      carga: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
        // DECIMAL chega como string do mysql2; expomos como número.
        get() {
          const valor = this.getDataValue('carga');
          return valor === null || valor === undefined ? valor : Number(valor);
        },
      },
    },
    { tableName: 'treinos', timestamps: true },
  );

  Treino.associate = (models) => {
    Treino.belongsTo(models.Jogador, {
      foreignKey: 'jogadorId',
      as: 'jogador',
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    });
  };

  return Treino;
};
