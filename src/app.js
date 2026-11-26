const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const routes = require('./routes');
const { errorHandler, rotaNaoEncontrada } = require('./middlewares/errorHandler');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ api: 'Treinos Esportivos', documentacao: '/api-docs' });
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(routes);

app.use(rotaNaoEncontrada);
app.use(errorHandler);

module.exports = app;
