const test = require('node:test');
const assert = require('node:assert/strict');
const { calcularCarga } = require('../src/services/cargaService');

test('exemplo do enunciado: físico, 60 min, intensidade 8 = 72', () => {
  assert.equal(calcularCarga('F', 60, 8), 72);
});

test('multiplicadores: técnico 1,2 e estratégico 1,0', () => {
  assert.equal(calcularCarga('T', 45, 6), 32.4);
  assert.equal(calcularCarga('E', 90, 5), 45);
});

test('intensidade fora de 1..10 ou não inteira gera erro 400', () => {
  for (const valor of [0, 11, -1, 5.5, '8', null, undefined]) {
    assert.throws(() => calcularCarga('F', 60, valor), (e) => e.status === 400);
  }
  assert.equal(calcularCarga('E', 10, 1), 1);
  assert.equal(calcularCarga('E', 10, 10), 10);
});

test('duração não positiva ou inválida gera erro 400', () => {
  for (const valor of [0, -30, 1.5, 'abc', null]) {
    assert.throws(() => calcularCarga('F', valor, 5), (e) => e.status === 400);
  }
});

test('tipo inválido gera erro 400', () => {
  assert.throws(() => calcularCarga('X', 60, 5), (e) => e.status === 400);
});
