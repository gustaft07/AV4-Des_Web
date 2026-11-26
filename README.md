# API de Treinos Esportivos (Node.js + Express + Sequelize + MySQL)

API REST para registrar treinos de atletas, calcular a **carga** de cada sessão e identificar **risco de sobrecarga** semanal.
O indicador de risco é exclusivamente didático (não é diagnóstico nem predição clínica de lesão).

## Requisitos
- Node.js 18+ (testado com 22)
- MySQL 8 (ou 5.7+) em execução

## Instalação e execução

```bash
npm install
cp .env.example .env        # edite com seu usuário/senha do MySQL (nunca versione o .env)

# 1) criar o banco (ou crie manualmente: CREATE DATABASE treinos_esportivos CHARACTER SET utf8mb4;)
npm run db:create
# 2) criar as tabelas via migrations
npm run db:migrate
# 3) popular com a massa de testes (limite 100, 7 atletas, 20 treinos)
npm run db:seed

npm start                   # ou: npm run dev (reinicia ao salvar)
```

- API: `http://localhost:3000`
- **Swagger UI:** `http://localhost:3000/api-docs`
- Recomeçar do zero (apaga e recria os dados de teste): `npm run db:reset`

## Testes
- **Unitários** (sem banco): `npm test` — carga, validações, semana segunda–domingo, risco (`>` estrito), empates e semana vazia.
- **Roteiro de requisições** (com a API no ar): `requests.http` (extensão REST Client do VS Code) ou o próprio Swagger.
- Resultados esperados de cada cenário obrigatório: `docs/EVIDENCIAS.md`.

## Estrutura
```
src/
  config/        config.js (CLI + .env), database.js (instância Sequelize, dialeto mysql)
  models/        jogador.js, treino.js, configuracao.js, index.js (associações)
  services/      cargaService, jogadorService, treinoService, configuracaoService,
                 relatorioService (consultas Sequelize) e relatorioConsolidacao (regras puras)
  controllers/   tradução HTTP (try/catch -> next(erro))
  routes/        rotas por recurso
  middlewares/   errorHandler (status HTTP sem vazar detalhes do banco)
  migrations/    criação das tabelas (Sequelize CLI)
  seeders/       configuração + jogadores + treinos de teste
  data/          massaDeTeste.js (fonte única dos seeders)
  docs/          swagger.js (OpenAPI 3)
  utils/         AppError, constantes, datas (UTC), validações
tests/           testes unitários (node:test)
```

## Endpoints
| Método | Endpoint | Status |
|---|---|---|
| POST | `/jogadores` | 201, 400 |
| GET | `/jogadores` (`?posicao=&ativo=`) | 200, 400 |
| GET | `/jogadores/:id` | 200, 400, 404 |
| PUT | `/jogadores/:id` | 200, 400, 404 |
| PATCH | `/jogadores/:id/desativar` | 200, 404 |
| GET / PUT | `/configuracao` | 200/201, 400, 404 |
| POST | `/treinos` | 201, 400, 404, 409 |
| GET | `/treinos` (`?jogadorId=&tipo=&dataInicio=&dataFim=`) | 200, 400 |
| GET | `/treinos/jogador/:id` | 200, 400, 404 |
| DELETE | `/treinos/:codigo` | 200, 404 |
| GET | `/relatorios/semanal?data=YYYY-MM-DD` | 200, 400, 409 |

Qualquer erro inesperado retorna `500 { "erro": "Erro interno do servidor." }`; detalhes só no log do servidor.

## Estratégia de criação das tabelas
**Migrations com Sequelize CLI** (`src/migrations`), versionadas e reversíveis (`npm run db:migrate:undo:all`).
Não há `sync()` na aplicação e **nunca** `sync({ force: true })`, então dados existentes não são apagados ao subir a API.
As migrations criam `jogadores`, `configuracoes` e `treinos` (FK `jogadorId` com `ON DELETE RESTRICT`, `codigo` UNIQUE e índices por data/jogador para o relatório).

## Onde o Sequelize e o async/await foram usados
- **Conexão/dialeto:** `config/database.js` (`new Sequelize(..., { dialect: 'mysql' })`, driver `mysql2`, credenciais do `.env`).
- **Models e validações:** `models/*.js` (`define`, ENUMs, `validate`, `unique`); **associações** em `models/index.js` → `Jogador.hasMany(Treino)` e `Treino.belongsTo(Jogador)`.
- **CRUD (todos `async/await`):** `create` (cadastrar jogador/treino, configuração), `findAll` (listagens), `findByPk`/`findOne` (consultas), `update`/instância `.update` (atualizar/desativar), `destroy` (excluir treino).
- **Agregações no relatório** (`relatorioService.gerarRelatorioSemanal`): `include` (Jogador), `where` com `Op.between` (segunda 00:00 → domingo 23:59:59.999), `group`, `fn('SUM'|'COUNT'|'AVG')` e `col`, além de `Treino.count`. As quatro consultas rodam em paralelo com `Promise.all`.
- **Sem SQL bruto** nas funcionalidades principais (seeders/migrations usam a `queryInterface` do Sequelize).

## Funções mínimas
`cadastrarJogador`, `listarJogadores`, `atualizarJogador`, `desativarJogador` (jogadorService) · `registrarTreino`, `listarTreinos`, `excluirTreino` (treinoService) · `calcularCarga` (cargaService, reexportada em treinoService) · `gerarRelatorioSemanal` (relatorioService).

## Decisões de interpretação
- **Carga arredondada a 2 casas** (igual ao `DECIMAL(8,2)`); a comparação com o limite é feita em centavos para evitar erro de ponto flutuante. Risco só com `soma > limite`.
- **Semana e datas em UTC** (`timezone: '+00:00'`); qualquer dia da semana serve como `data` no relatório.
- **Configuração:** registro único vigente; `PUT /configuracao` atualiza (ou cria no primeiro uso, retornando 201). O relatório usa o limite atual para qualquer semana consultada, então comparar semanas passadas usa o mesmo limite.
- **Jogador inexistente → 404; jogador inativo → 409** (conflito de estado); **código duplicado → 409**; intensidade/duração/tipo/posição inválidos → 400.
- **Tipos e inteiros estritos:** `intensidade`, `duracaoMin`, `jogadorId` e `cargaMaximaSemanal` devem ser números JSON (`"8"` é rejeitado).
- Siglas das posições: G = Goleiro, Z = Zagueiro, M = Meio-campista, A = Atacante.
- **Rankings** só com jogadores com ≥ 1 treino na semana (informado em `criterioRanking`); empates retornam todos os jogadores empatados; semana vazia devolve indicadores zerados, rankings `null` e uma observação. Jogadores inativos que treinaram na semana continuam aparecendo (histórico preservado).
- **Relatório sem limite configurado → 409**, com mensagem orientando o `PUT /configuracao`.
