// Todas as datas são tratadas em UTC. Semana de referência: segunda a domingo.
const DIA_MS = 24 * 60 * 60 * 1000;

// Aceita estritamente YYYY-MM-DD e rejeita datas inexistentes (ex.: 2026-02-30).
function parseDataISO(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const data = new Date(`${texto}T00:00:00.000Z`);
  if (Number.isNaN(data.getTime())) return null;
  return data.toISOString().slice(0, 10) === texto ? data : null;
}

// Aceita YYYY-MM-DD ou data/hora ISO 8601 (ex.: 2026-10-05T09:00:00Z).
function parseDataHora(valor) {
  if (typeof valor !== 'string') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return parseDataISO(valor);
  if (!/^\d{4}-\d{2}-\d{2}T/.test(valor)) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
}

// Retorna a segunda-feira 00:00:00.000 e o domingo 23:59:59.999 (UTC) da semana da data.
function intervaloSemana(data) {
  const diaSemana = data.getUTCDay(); // 0 = domingo
  const diasDesdeSegunda = (diaSemana + 6) % 7;
  const inicio = new Date(
    Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate()) - diasDesdeSegunda * DIA_MS,
  );
  const fim = new Date(inicio.getTime() + 7 * DIA_MS - 1);
  return { inicio, fim };
}

function fimDoDia(data) {
  return new Date(Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate()) + DIA_MS - 1);
}

function formatarData(data) {
  return data.toISOString().slice(0, 10);
}

module.exports = { parseDataISO, parseDataHora, intervaloSemana, fimDoDia, formatarData };
