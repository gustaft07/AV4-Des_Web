const test = require('node:test');
const assert = require('node:assert/strict');
const { consolidarRelatorio } = require('../src/services/relatorioConsolidacao');

const inicio = new Date('2026-10-05T00:00:00.000Z');
const fim = new Date('2026-10-11T23:59:59.999Z');
const jog = (id, nome, posicao) => ({ id, nome, posicao, ativo: 1 });
const base = { referencia: '2026-10-05', inicio, fim, linhasTipo: [], linhasPosicao: [] };

test('semana sem treinos: zerada, sem ranking e sem risco', () => {
  const r = consolidarRelatorio({ ...base, limite: 100, totalTreinos: 0, linhasJogador: [] });
  assert.equal(r.totalTreinos, 0);
  assert.equal(r.maiorCargaSemanal, null);
  assert.equal(r.menorCargaSemanal, null);
  assert.equal(r.jogadoresEmRisco.quantidade, 0);
  assert.ok(r.observacoes.length > 0);
  assert.equal(r.mediaPorTipo.length, 3);
  assert.equal(r.porPosicao.length, 4);
});

test('risco só quando estritamente maior que o limite (empate não sinaliza)', () => {
  const r = consolidarRelatorio({
    ...base,
    limite: 100,
    totalTreinos: 3,
    linhasJogador: [
      { jogadorId: 1, cargaSemanal: '100.00', totalTreinos: 1, jogador: jog(1, 'A', 'G') },
      { jogadorId: 2, cargaSemanal: '100.01', totalTreinos: 1, jogador: jog(2, 'B', 'A') },
      { jogadorId: 3, cargaSemanal: '99.99', totalTreinos: 1, jogador: jog(3, 'C', 'M') },
    ],
  });
  const porNome = Object.fromEntries(r.porJogador.map((j) => [j.nome, j]));
  assert.equal(porNome.A.risco, false);
  assert.equal(porNome.B.risco, true);
  assert.equal(porNome.B.alerta, 'RISCO DE SOBRECARGA');
  assert.equal(porNome.C.risco, false);
  assert.equal(r.jogadoresEmRisco.quantidade, 1);
});

test('empate na maior carga lista todos os jogadores empatados', () => {
  const r = consolidarRelatorio({
    ...base,
    limite: 200,
    totalTreinos: 3,
    linhasJogador: [
      { jogadorId: 1, cargaSemanal: '80.00', totalTreinos: 2, jogador: jog(1, 'Ana', 'G') },
      { jogadorId: 2, cargaSemanal: '80.00', totalTreinos: 1, jogador: jog(2, 'Beto', 'A') },
      { jogadorId: 3, cargaSemanal: '30.00', totalTreinos: 1, jogador: jog(3, 'Caio', 'M') },
    ],
  });
  assert.equal(r.maiorCargaSemanal.empate, true);
  assert.equal(r.maiorCargaSemanal.jogadores.length, 2);
  assert.equal(r.menorCargaSemanal.empate, false);
  assert.equal(r.menorCargaSemanal.jogadores[0].nome, 'Caio');
});
