// Consolidação PURA do relatório (sem acesso a banco): recebe as linhas já agregadas
// pelo Sequelize e monta indicadores, rankings, empates e observações.
const {
  TIPOS_TREINO,
  POSICOES,
  NOME_TIPO,
  NOME_POSICAO,
  ALERTA_RISCO,
} = require('../utils/constantes');

const centavos = (n) => Math.round(Number(n) * 100);
const arredondar = (n) => centavos(n) / 100;
// Risco SOMENTE se estritamente maior que o limite (empate não sinaliza).
const excedeLimite = (carga, limite) => centavos(carga) > centavos(limite);

const CRITERIO_RANKING =
  'Os rankings (maior/menor carga) consideram apenas jogadores com pelo menos 1 treino na semana.';

function extremo(lista, modo) {
  if (lista.length === 0) return null;
  const valores = lista.map((j) => centavos(j.cargaSemanal));
  const alvo = modo === 'max' ? Math.max(...valores) : Math.min(...valores);
  const jogadores = lista
    .filter((j) => centavos(j.cargaSemanal) === alvo)
    .map(({ jogadorId, nome, posicao, cargaSemanal, totalTreinos }) => ({
      jogadorId,
      nome,
      posicao,
      cargaSemanal,
      totalTreinos,
    }));
  return { cargaSemanal: alvo / 100, empate: jogadores.length > 1, jogadores };
}

function consolidarRelatorio({ referencia, inicio, fim, limite, totalTreinos, linhasJogador, linhasTipo, linhasPosicao }) {
  const limiteNumero = arredondar(limite);

  const porJogador = linhasJogador
    .map((l) => {
      const cargaSemanal = arredondar(l.cargaSemanal);
      const risco = excedeLimite(cargaSemanal, limiteNumero);
      return {
        jogadorId: l.jogador.id,
        nome: l.jogador.nome,
        posicao: l.jogador.posicao,
        ativo: Boolean(l.jogador.ativo),
        totalTreinos: Number(l.totalTreinos),
        cargaSemanal,
        risco,
        alerta: risco ? ALERTA_RISCO : null,
      };
    })
    .sort((a, b) => b.cargaSemanal - a.cargaSemanal || a.nome.localeCompare(b.nome));

  const maior = extremo(porJogador, 'max');
  const menor = extremo(porJogador, 'min');
  const emRisco = porJogador.filter((j) => j.risco);

  const mediaPorTipo = TIPOS_TREINO.map((tipo) => {
    const l = linhasTipo.find((x) => x.tipo === tipo);
    const total = l ? Number(l.totalTreinos) : 0;
    return {
      tipo,
      nome: NOME_TIPO[tipo],
      totalTreinos: total,
      cargaTotal: l ? arredondar(l.cargaTotal) : 0,
      cargaMedia: total > 0 ? arredondar(l.cargaMedia) : null,
    };
  });

  const porPosicao = POSICOES.map((posicao) => {
    const l = linhasPosicao.find((x) => x.posicao === posicao);
    const total = l ? Number(l.totalTreinos) : 0;
    return {
      posicao,
      nome: NOME_POSICAO[posicao],
      totalTreinos: total,
      cargaMediaPorSessao: total > 0 ? arredondar(l.cargaMedia) : null,
    };
  });

  const observacoes = [];
  if (totalTreinos === 0) {
    observacoes.push('Semana sem treinos registrados: rankings vazios e indicadores zerados.');
  } else {
    if (porJogador.length === 1) observacoes.push('Apenas um jogador treinou na semana: maior e menor carga coincidem.');
    if (maior && maior.empate) observacoes.push('Empate na maior carga semanal: todos os jogadores empatados são listados.');
    if (menor && menor.empate) observacoes.push('Empate na menor carga semanal: todos os jogadores empatados são listados.');
    if (porJogador.some((j) => centavos(j.cargaSemanal) === centavos(limiteNumero))) {
      observacoes.push('Jogador com carga exatamente igual ao limite NÃO é sinalizado (risco só quando estritamente maior).');
    }
  }

  return {
    semana: { referencia, inicio: inicio.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) },
    limiteCargaSemanal: limiteNumero,
    criterioRanking: CRITERIO_RANKING,
    totalTreinos,
    porJogador,
    maiorCargaSemanal: maior,
    menorCargaSemanal: menor,
    jogadoresEmRisco: {
      quantidade: emRisco.length,
      jogadores: emRisco.map((j) => ({
        jogadorId: j.jogadorId,
        nome: j.nome,
        posicao: j.posicao,
        cargaSemanal: j.cargaSemanal,
        excessoSobreLimite: arredondar(j.cargaSemanal - limiteNumero),
        alerta: ALERTA_RISCO,
      })),
    },
    mediaPorTipo,
    porPosicao,
    observacoes,
  };
}

module.exports = { consolidarRelatorio, excedeLimite, CRITERIO_RANKING };
