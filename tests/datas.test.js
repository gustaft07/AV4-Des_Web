const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDataISO, parseDataHora, intervaloSemana, formatarData } = require('../src/utils/datas');

test('2026-10-05 é segunda: semana vai de 05/10 a 11/10', () => {
  const { inicio, fim } = intervaloSemana(parseDataISO('2026-10-05'));
  assert.equal(inicio.toISOString(), '2026-10-05T00:00:00.000Z');
  assert.equal(fim.toISOString(), '2026-10-11T23:59:59.999Z');
});

test('qualquer dia da semana (quarta, domingo) resulta na mesma semana', () => {
  for (const dia of ['2026-10-07', '2026-10-11']) {
    const { inicio, fim } = intervaloSemana(parseDataISO(dia));
    assert.equal(formatarData(inicio), '2026-10-05');
    assert.equal(formatarData(fim), '2026-10-11');
  }
});

test('segunda seguinte pertence à semana seguinte', () => {
  const { inicio } = intervaloSemana(parseDataISO('2026-10-12'));
  assert.equal(formatarData(inicio), '2026-10-12');
});

test('datas inválidas são rejeitadas', () => {
  assert.equal(parseDataISO('2026-02-30'), null);
  assert.equal(parseDataISO('05/10/2026'), null);
  assert.equal(parseDataISO(undefined), null);
  assert.equal(parseDataHora('lixo'), null);
  assert.ok(parseDataHora('2026-10-05T09:00:00Z'));
});
