// Especificação OpenAPI 3.0 servida em /api-docs (swagger-ui-express).
// Os exemplos usam a massa de dados dos seeders (limite 100; semanas 05/10 e 12/10/2026).
const erro = (descricao, mensagem, extra = {}) => ({
  description: descricao,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' }, example: { erro: mensagem, ...extra } } },
});
const json = (descricao, exemplo, schema) => ({
  description: descricao,
  content: { 'application/json': { ...(schema ? { schema } : {}), example: exemplo } },
});
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } };

const jogadorExemplo = { id: 8, nome: 'Pedro Henrique', posicao: 'G', ativo: true };
const treinoExemplo = {
  id: 21,
  codigo: 'T-0021',
  jogadorId: 1,
  dataTreino: '2026-10-19T09:00:00.000Z',
  tipo: 'F',
  duracaoMin: 60,
  intensidade: 8,
  carga: 72,
  jogador: { id: 1, nome: 'Carlos Mendes', posicao: 'G', ativo: true },
};

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API de Treinos Esportivos',
    version: '1.0.0',
    description:
      'Gerenciamento de treinos, carga semanal e **risco de sobrecarga** (indicador exclusivamente didático, não é diagnóstico clínico).\n\n' +
      'Carga = (duracaoMin / 10) × intensidade × multiplicador (F=1,5; T=1,2; E=1,0). Semana: segunda a domingo (UTC). Risco somente se carga semanal > limite.',
  },
  tags: [{ name: 'Jogadores' }, { name: 'Configuração' }, { name: 'Treinos' }, { name: 'Relatórios' }],
  paths: {
    '/jogadores': {
      post: {
        tags: ['Jogadores'],
        summary: 'Cadastrar atleta',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/JogadorEntrada' },
              example: { nome: 'Pedro Henrique', posicao: 'G' },
            },
          },
        },
        responses: {
          201: json('Atleta criado', jogadorExemplo),
          400: erro('Dados inválidos', 'Dados inválidos.', { detalhes: ['Posição inválida. Use: G, Z, M, A.'] }),
        },
      },
      get: {
        tags: ['Jogadores'],
        summary: 'Listar atletas (filtros opcionais)',
        parameters: [
          { name: 'posicao', in: 'query', schema: { type: 'string', enum: ['G', 'Z', 'M', 'A'] } },
          { name: 'ativo', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: {
          200: json('Lista de atletas', [
            { id: 6, nome: 'Bruno Lima', posicao: 'A', ativo: true },
            { id: 1, nome: 'Carlos Mendes', posicao: 'G', ativo: true },
          ]),
          400: erro('Filtro inválido', 'Posição inválida. Use: G, Z, M, A.'),
        },
      },
    },
    '/jogadores/{id}': {
      get: {
        tags: ['Jogadores'],
        summary: 'Consultar atleta',
        parameters: [idParam],
        responses: {
          200: json('Atleta', { id: 1, nome: 'Carlos Mendes', posicao: 'G', ativo: true }),
          404: erro('Não encontrado', 'Jogador não encontrado.'),
        },
      },
      put: {
        tags: ['Jogadores'],
        summary: 'Atualizar atleta',
        parameters: [idParam],
        requestBody: {
          required: true,
          content: { 'application/json': { example: { nome: 'Carlos Mendes Jr.', posicao: 'G' } } },
        },
        responses: {
          200: json('Atleta atualizado', { id: 1, nome: 'Carlos Mendes Jr.', posicao: 'G', ativo: true }),
          400: erro('Dados inválidos', 'Informe ao menos um campo para atualizar: nome, posicao ou ativo.'),
          404: erro('Não encontrado', 'Jogador não encontrado.'),
        },
      },
    },
    '/jogadores/{id}/desativar': {
      patch: {
        tags: ['Jogadores'],
        summary: 'Desativar atleta (preserva o histórico de treinos)',
        parameters: [idParam],
        responses: {
          200: json('Atleta desativado', {
            mensagem: 'Jogador desativado. Histórico de treinos preservado.',
            jogador: { id: 3, nome: 'Diego Alves', posicao: 'M', ativo: false },
          }),
          404: erro('Não encontrado', 'Jogador não encontrado.'),
        },
      },
    },
    '/configuracao': {
      get: {
        tags: ['Configuração'],
        summary: 'Consultar limite máximo semanal de carga',
        responses: {
          200: json('Configuração vigente', { id: 1, cargaMaximaSemanal: 100, dataVigencia: '2026-10-01T00:00:00.000Z' }),
          404: erro('Não configurado', 'Limite semanal ainda não configurado. Use PUT /configuracao.'),
        },
      },
      put: {
        tags: ['Configuração'],
        summary: 'Cadastrar/atualizar limite máximo semanal',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ConfiguracaoEntrada' },
              example: { cargaMaximaSemanal: 100, dataVigencia: '2026-10-01' },
            },
          },
        },
        responses: {
          200: json('Atualizada', { id: 1, cargaMaximaSemanal: 100, dataVigencia: '2026-10-01T00:00:00.000Z' }),
          201: json('Criada (primeira configuração)', { id: 1, cargaMaximaSemanal: 100, dataVigencia: '2026-10-01T00:00:00.000Z' }),
          400: erro('Dados inválidos', "O campo 'cargaMaximaSemanal' deve ser um número maior que zero."),
        },
      },
    },
    '/treinos': {
      post: {
        tags: ['Treinos'],
        summary: 'Registrar sessão (calcula e armazena a carga)',
        description:
          'Validações: intensidade 1–10 (400), duração inteira > 0 (400), tipo F/T/E (400), jogador inexistente (404), jogador inativo (409), código duplicado (409).',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TreinoEntrada' },
              examples: {
                valido: {
                  summary: 'Físico, 60 min, intensidade 8 → carga 72',
                  value: { codigo: 'T-0021', jogadorId: 1, dataTreino: '2026-10-19T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 8 },
                },
                codigoDuplicado: {
                  summary: 'Código já existente → 409',
                  value: { codigo: 'T-0001', jogadorId: 1, dataTreino: '2026-10-19', tipo: 'F', duracaoMin: 60, intensidade: 8 },
                },
                intensidadeInvalida: {
                  summary: 'Intensidade 11 → 400',
                  value: { codigo: 'T-0099', jogadorId: 1, dataTreino: '2026-10-19', tipo: 'F', duracaoMin: 60, intensidade: 11 },
                },
                duracaoInvalida: {
                  summary: 'Duração 0 → 400',
                  value: { codigo: 'T-0098', jogadorId: 1, dataTreino: '2026-10-19', tipo: 'T', duracaoMin: 0, intensidade: 5 },
                },
                jogadorInexistente: {
                  summary: 'Jogador 999 → 404',
                  value: { codigo: 'T-0097', jogadorId: 999, dataTreino: '2026-10-19', tipo: 'E', duracaoMin: 60, intensidade: 5 },
                },
                jogadorInativo: {
                  summary: 'Jogador 7 (inativo) → 409',
                  value: { codigo: 'T-0096', jogadorId: 7, dataTreino: '2026-10-19', tipo: 'E', duracaoMin: 60, intensidade: 5 },
                },
              },
            },
          },
        },
        responses: {
          201: json('Treino registrado (carga = (60/10) × 8 × 1,5 = 72)', treinoExemplo),
          400: erro('Intensidade/duração/tipo inválidos', 'A intensidade deve ser um inteiro entre 1 e 10.'),
          404: erro('Jogador inexistente', 'Jogador não encontrado.'),
          409: erro('Código duplicado ou jogador inativo', "Já existe um treino com o código 'T-0001'."),
        },
      },
      get: {
        tags: ['Treinos'],
        summary: 'Listar e filtrar sessões (com dados do jogador)',
        parameters: [
          { name: 'jogadorId', in: 'query', schema: { type: 'integer' } },
          { name: 'tipo', in: 'query', schema: { type: 'string', enum: ['F', 'T', 'E'] } },
          { name: 'dataInicio', in: 'query', schema: { type: 'string', example: '2026-10-05' } },
          { name: 'dataFim', in: 'query', schema: { type: 'string', example: '2026-10-11' } },
        ],
        responses: {
          200: json('Lista de treinos', [treinoExemplo]),
          400: erro('Filtro inválido', "O filtro 'dataInicio' deve estar no formato YYYY-MM-DD."),
        },
      },
    },
    '/treinos/jogador/{id}': {
      get: {
        tags: ['Treinos'],
        summary: 'Treinos de um atleta (aceita os mesmos filtros de tipo e período)',
        parameters: [idParam],
        responses: {
          200: json('Treinos do atleta', [treinoExemplo]),
          404: erro('Atleta inexistente', 'Jogador não encontrado.'),
        },
      },
    },
    '/treinos/{codigo}': {
      delete: {
        tags: ['Treinos'],
        summary: 'Excluir sessão pelo código',
        parameters: [{ name: 'codigo', in: 'path', required: true, schema: { type: 'string', example: 'T-0021' } }],
        responses: {
          200: json('Excluído', { mensagem: 'Treino excluído com sucesso.', codigo: 'T-0021' }),
          404: erro('Não encontrado', "Treino 'T-0999' não encontrado."),
        },
      },
    },
    '/relatorios/semanal': {
      get: {
        tags: ['Relatórios'],
        summary: 'Relatório semanal de performance',
        description:
          'Qualquer data da semana serve de referência (a semana é segunda–domingo). Rankings consideram só jogadores com ≥ 1 treino na semana. ' +
          'Semana sem treinos retorna indicadores zerados e rankings `null`. Empates são listados integralmente.',
        parameters: [
          { name: 'data', in: 'query', required: true, schema: { type: 'string', example: '2026-10-05' }, description: 'YYYY-MM-DD' },
        ],
        responses: {
          200: json('Relatório consolidado (exemplo resumido da semana 05–11/10/2026)', {
            semana: { referencia: '2026-10-05', inicio: '2026-10-05', fim: '2026-10-11' },
            limiteCargaSemanal: 100,
            criterioRanking: 'Os rankings (maior/menor carga) consideram apenas jogadores com pelo menos 1 treino na semana.',
            totalTreinos: 11,
            porJogador: [
              { jogadorId: 5, nome: 'Mateus Rocha', posicao: 'A', ativo: true, totalTreinos: 1, cargaSemanal: 108, risco: true, alerta: 'RISCO DE SOBRECARGA' },
              { jogadorId: 6, nome: 'Bruno Lima', posicao: 'A', ativo: true, totalTreinos: 2, cargaSemanal: 100, risco: false, alerta: null },
            ],
            maiorCargaSemanal: { cargaSemanal: 108, empate: false, jogadores: [{ jogadorId: 5, nome: 'Mateus Rocha', posicao: 'A', cargaSemanal: 108, totalTreinos: 1 }] },
            menorCargaSemanal: { cargaSemanal: 52, empate: false, jogadores: [{ jogadorId: 4, nome: 'Lucas Pereira', posicao: 'M', cargaSemanal: 52, totalTreinos: 2 }] },
            jogadoresEmRisco: { quantidade: 2, jogadores: ['...'] },
            mediaPorTipo: [{ tipo: 'F', nome: 'Físico', totalTreinos: 4, cargaTotal: 315, cargaMedia: 78.75 }],
            porPosicao: [{ posicao: 'G', nome: 'Goleiro', totalTreinos: 2, cargaMediaPorSessao: 52.2 }],
            observacoes: ['Jogador com carga exatamente igual ao limite NÃO é sinalizado (risco só quando estritamente maior).'],
          }),
          400: erro('Data ausente ou inválida', "O parâmetro 'data' deve ser uma data válida no formato YYYY-MM-DD."),
          409: erro('Limite não configurado', 'Limite semanal não configurado. Use PUT /configuracao antes de gerar o relatório.'),
        },
      },
    },
  },
  components: {
    schemas: {
      Erro: {
        type: 'object',
        properties: { erro: { type: 'string' }, detalhes: { type: 'array', items: { type: 'string' } } },
      },
      JogadorEntrada: {
        type: 'object',
        required: ['nome', 'posicao'],
        properties: { nome: { type: 'string' }, posicao: { type: 'string', enum: ['G', 'Z', 'M', 'A'] } },
      },
      ConfiguracaoEntrada: {
        type: 'object',
        required: ['cargaMaximaSemanal'],
        properties: { cargaMaximaSemanal: { type: 'number', example: 100 }, dataVigencia: { type: 'string', example: '2026-10-01' } },
      },
      TreinoEntrada: {
        type: 'object',
        required: ['codigo', 'jogadorId', 'dataTreino', 'tipo', 'duracaoMin', 'intensidade'],
        properties: {
          codigo: { type: 'string', example: 'T-0021' },
          jogadorId: { type: 'integer', example: 1 },
          dataTreino: { type: 'string', example: '2026-10-19T09:00:00Z' },
          tipo: { type: 'string', enum: ['F', 'T', 'E'] },
          duracaoMin: { type: 'integer', minimum: 1, example: 60 },
          intensidade: { type: 'integer', minimum: 1, maximum: 10, example: 8 },
        },
      },
    },
  },
};
