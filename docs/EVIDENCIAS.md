# Evidências dos testes obrigatórios

> **Como ler este documento:** os valores abaixo foram **calculados a partir da massa de dados dos seeders**, usando o mesmo `calcularCarga` e a mesma consolidação (`relatorioConsolidacao`) da API (script executado fora do banco), e os textos de erro são os do código. Eles representam a resposta **esperada**. Para anexar a evidência real da sua entrega, rode `npm run db:reset` + `npm start`, execute os mesmos passos no Swagger (`/api-docs`) ou no `requests.http` e capture as telas/respostas. Os 12 testes unitários (`npm test`) passam.

Massa: limite semanal = **100**; 7 atletas (G, Z, Z, M, M, A, A; o id 7 é inativo); 20 treinos (7 F, 7 T, 6 E).

## 1. Cadastro de atletas e treinos
`GET /jogadores` → 200, 7 atletas cobrindo G, Z, M, A. `GET /treinos` → 200, 20 treinos nos tipos F, T e E.

## 2. Limite com atleta acima e abaixo
`GET /configuracao` → `200 { "id": 1, "cargaMaximaSemanal": 100, ... }`. Semana 05/10: Mateus (108) e Carlos (104,4) acima; Lucas (52), Diego (81) e outros abaixo.

## 3. Validação manual da carga
`POST /treinos` `{ "codigo": "T-0021", "jogadorId": 1, "dataTreino": "2026-10-19T09:00:00Z", "tipo": "F", "duracaoMin": 60, "intensidade": 8 }`
→ **201**, `"carga": 72`. Conferência: (60 / 10) × 8 × 1,5 = 6 × 8 × 1,5 = **72**.
Outras (seed): T-0002 técnico 45 min, int. 6 → 4,5 × 6 × 1,2 = **32,4**; T-0004 estratégico 90 min, int. 5 → 9 × 5 × 1,0 = **45**.

## 4. Erros de validação
| Cenário | Requisição | Resposta esperada |
|---|---|---|
| Código duplicado | `POST /treinos` com `T-0001` | **409** `{"erro":"Já existe um treino com o código 'T-0001'."}` |
| Intensidade inválida | `intensidade: 11` (ou 0) | **400** `{"erro":"A intensidade deve ser um inteiro entre 1 e 10."}` |
| Duração não positiva | `duracaoMin: 0` | **400** `{"erro":"O campo 'duracaoMin' deve ser um inteiro maior que zero."}` |
| Atleta inexistente | `jogadorId: 999` | **404** `{"erro":"Jogador não encontrado."}` |
| Atleta inativo | `jogadorId: 7` | **409** `{"erro":"Jogador inativo: não é possível registrar treinos."}` |
| Posição inválida | `POST /jogadores` com `"X"` | **400** `{"erro":"Dados inválidos.","detalhes":["Posição inválida. Use: G, Z, M, A."]}` |
| Excluir inexistente | `DELETE /treinos/T-0999` | **404** `{"erro":"Treino 'T-0999' não encontrado."}` |
| Data do relatório inválida | `?data=2026-13-40` | **400** `{"erro":"O parâmetro 'data' deve ser uma data válida no formato YYYY-MM-DD."}` |

## 5. Relatório semanal — duas semanas

### `GET /relatorios/semanal?data=2026-10-05` (05/10 a 11/10) — 11 treinos
| Atleta | Pos. | Treinos | Carga | Risco |
|---|---|---|---|---|
| Mateus Rocha | A | 1 | 108 | **RISCO DE SOBRECARGA** (+8) |
| Carlos Mendes | G | 2 | 104,4 | **RISCO DE SOBRECARGA** (+4,4) |
| Bruno Lima | A | 2 | 100 | não (empate com o limite) |
| Rafael Souza | Z | 2 | 95,4 | não |
| Diego Alves | M | 2 | 81 | não |
| Lucas Pereira | M | 2 | 52 | não |

Maior: Mateus Rocha (A) 108, 1 treino. Menor: Lucas Pereira (M) 52, 2 treinos. Em risco: **2**.
Média por tipo: F 78,75 (4 sessões) · T 35,7 (4) · E 27,67 (3).
Por posição: G 2 treinos, 52,2 · Z 2 treinos, 47,7 · M 4 treinos, 33,25 · A 3 treinos, 69,33.
(O treino T-0008 de domingo 11/10 às 21:00 UTC entra na semana 1: testa o limite domingo/segunda.)

### `GET /relatorios/semanal?data=2026-10-14` (12/10 a 18/10) — 9 treinos
| Atleta | Pos. | Treinos | Carga | Risco |
|---|---|---|---|---|
| Rafael Souza | Z | 2 | 144 | **RISCO DE SOBRECARGA** (+44) |
| Lucas Pereira | M | 2 | 97,2 | não |
| Carlos Mendes | G | 2 | 73,2 | não |
| Diego Alves | M | 1 | 30 | não |
| Mateus Rocha | A | 1 | 14,4 | não |
| Bruno Lima | A | 1 | 12 | não |

Maior: Rafael Souza 144. Menor: Bruno Lima 12. Em risco: **1**.
Média por tipo: F 66 (3) · T 33,6 (3) · E 24 (3).
Por posição: G 2 treinos, 36,6 · Z 2, 72 · M 3, 42,4 · A 2, 13,2.

### Comparação semana 1 → semana 2
| Atleta | Semana 1 | Semana 2 |
|---|---|---|
| Carlos (G) | 104,4 (risco) | 73,2 |
| Rafael (Z) | 95,4 | 144 (risco) |
| Diego (M) | 81 | 30 |
| Lucas (M) | 52 | 97,2 |
| Mateus (A) | 108 (risco) | 14,4 |
| Bruno (A) | 100 (empate, sem risco) | 12 |

| Tipo | Média S1 | Média S2 | | Posição | Média S1 | Média S2 |
|---|---|---|---|---|---|---|
| F | 78,75 | 66 | | G | 52,2 | 36,6 |
| T | 35,7 | 33,6 | | Z | 47,7 | 72 |
| E | 27,67 | 24 | | M | 33,25 | 42,4 |
| | | | | A | 69,33 | 13,2 |

### Semana sem treinos — `?data=2026-09-07`
`200` com `totalTreinos: 0`, `porJogador: []`, `maiorCargaSemanal: null`, `menorCargaSemanal: null`, `jogadoresEmRisco.quantidade: 0`, médias por tipo/posição com `totalTreinos: 0` e média `null`, e observação "Semana sem treinos registrados: rankings vazios e indicadores zerados."

## 6. Falhas sem vazar credenciais
- Erros de validação e regras de negócio retornam apenas mensagens controladas (tabela do item 4).
- Qualquer falha inesperada (ex.: banco indisponível durante uma requisição) retorna `500 {"erro":"Erro interno do servidor."}`; só `nome: mensagem` do erro vai para o log do servidor.
- Na inicialização, se o MySQL não conectar, o console mostra apenas o tipo do erro (`Falha ao conectar no banco de dados (SequelizeConnectionRefusedError)`), sem host, usuário ou senha.
- JSON malformado → `400 {"erro":"JSON inválido no corpo da requisição."}`; rota inexistente → `404`.
