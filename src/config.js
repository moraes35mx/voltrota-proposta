// Tudo que muda sem mexer no resto. `null` = ainda não confirmado: a página mostra "a confirmar" em vez de inventar.
export const CONFIG = {
  marca: 'VoltRota',            // nome provisório
  modelo: null,                 // ex.: 'Marca Modelo 2027'
  entrada: 287.56,              // primeiras 2 semanas
  depois: 398.22,               // valor depois das 2 primeiras semanas
  periodoDepois: null,          // 'por mês', 'por quinzena' ou 'por semana'
  prazoMinimo: '1 mês',
};
