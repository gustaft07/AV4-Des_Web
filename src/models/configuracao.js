module.exports = (sequelize, DataTypes) => {
  const Configuracao = sequelize.define(
    'Configuracao',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      cargaMaximaSemanal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          notNull: { msg: "O campo 'cargaMaximaSemanal' é obrigatório." },
          min: { args: [0.01], msg: "O campo 'cargaMaximaSemanal' deve ser maior que zero." },
        },
        get() {
          const valor = this.getDataValue('cargaMaximaSemanal');
          return valor === null || valor === undefined ? valor : Number(valor);
        },
      },
      dataVigencia: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'configuracoes', timestamps: true },
  );

  return Configuracao;
};
