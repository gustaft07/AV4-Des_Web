// Massa de dados de teste: 7 jogadores (4 posições; 1 inativo) e 20 treinos (F, T e E)
// distribuídos em duas semanas (05-11/10/2026 e 12-18/10/2026). Limite de teste: 100.
const jogadores = [
  { id: 1, nome: 'Carlos Mendes', posicao: 'G', ativo: true },
  { id: 2, nome: 'Rafael Souza', posicao: 'Z', ativo: true },
  { id: 3, nome: 'Diego Alves', posicao: 'M', ativo: true },
  { id: 4, nome: 'Lucas Pereira', posicao: 'M', ativo: true },
  { id: 5, nome: 'Mateus Rocha', posicao: 'A', ativo: true },
  { id: 6, nome: 'Bruno Lima', posicao: 'A', ativo: true },
  { id: 7, nome: 'Henrique Dias', posicao: 'Z', ativo: false }, // inativo (teste de 409)
];

const treinos = [
  // Semana 1 (05/10 a 11/10)
  { codigo: 'T-0001', jogadorId: 1, dataTreino: '2026-10-05T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 8 },
  { codigo: 'T-0002', jogadorId: 1, dataTreino: '2026-10-07T09:00:00Z', tipo: 'T', duracaoMin: 45, intensidade: 6 },
  { codigo: 'T-0003', jogadorId: 2, dataTreino: '2026-10-05T09:00:00Z', tipo: 'T', duracaoMin: 60, intensidade: 7 },
  { codigo: 'T-0004', jogadorId: 2, dataTreino: '2026-10-08T09:00:00Z', tipo: 'E', duracaoMin: 90, intensidade: 5 },
  { codigo: 'T-0005', jogadorId: 3, dataTreino: '2026-10-06T09:00:00Z', tipo: 'F', duracaoMin: 50, intensidade: 6 },
  { codigo: 'T-0006', jogadorId: 3, dataTreino: '2026-10-09T09:00:00Z', tipo: 'T', duracaoMin: 60, intensidade: 5 },
  { codigo: 'T-0007', jogadorId: 4, dataTreino: '2026-10-06T09:00:00Z', tipo: 'E', duracaoMin: 70, intensidade: 4 },
  { codigo: 'T-0008', jogadorId: 4, dataTreino: '2026-10-11T21:00:00Z', tipo: 'T', duracaoMin: 40, intensidade: 5 }, // domingo (limite da semana)
  { codigo: 'T-0009', jogadorId: 5, dataTreino: '2026-10-07T09:00:00Z', tipo: 'F', duracaoMin: 80, intensidade: 9 },
  { codigo: 'T-0010', jogadorId: 6, dataTreino: '2026-10-08T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 10 },
  { codigo: 'T-0011', jogadorId: 6, dataTreino: '2026-10-10T09:00:00Z', tipo: 'E', duracaoMin: 50, intensidade: 2 }, // total = 100 (empate com o limite)
  // Semana 2 (12/10 a 18/10)
  { codigo: 'T-0012', jogadorId: 1, dataTreino: '2026-10-12T09:00:00Z', tipo: 'E', duracaoMin: 60, intensidade: 5 },
  { codigo: 'T-0013', jogadorId: 1, dataTreino: '2026-10-15T09:00:00Z', tipo: 'T', duracaoMin: 60, intensidade: 6 },
  { codigo: 'T-0014', jogadorId: 2, dataTreino: '2026-10-13T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 8 },
  { codigo: 'T-0015', jogadorId: 2, dataTreino: '2026-10-16T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 8 },
  { codigo: 'T-0016', jogadorId: 3, dataTreino: '2026-10-14T09:00:00Z', tipo: 'E', duracaoMin: 60, intensidade: 5 },
  { codigo: 'T-0017', jogadorId: 4, dataTreino: '2026-10-12T09:00:00Z', tipo: 'T', duracaoMin: 60, intensidade: 6 },
  { codigo: 'T-0018', jogadorId: 4, dataTreino: '2026-10-14T09:00:00Z', tipo: 'F', duracaoMin: 60, intensidade: 6 },
  { codigo: 'T-0019', jogadorId: 5, dataTreino: '2026-10-15T09:00:00Z', tipo: 'T', duracaoMin: 30, intensidade: 4 },
  { codigo: 'T-0020', jogadorId: 6, dataTreino: '2026-10-17T09:00:00Z', tipo: 'E', duracaoMin: 40, intensidade: 3 },
];

const LIMITE_TESTE = 100;

module.exports = { jogadores, treinos, LIMITE_TESTE };
