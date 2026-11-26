const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const models = {
  Jogador: require('./jogador')(sequelize, DataTypes),
  Treino: require('./treino')(sequelize, DataTypes),
  Configuracao: require('./configuracao')(sequelize, DataTypes),
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') model.associate(models);
});

module.exports = { sequelize, ...models };
