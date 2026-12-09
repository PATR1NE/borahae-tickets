export interface Sector {
  id: number;
  name: string;
  description: string;
  fullPrice: number;
  halfPrice: number;
}

export interface Show {
  id: number;
  title: string;
  date: string;
  location: string;
  description: string;
  category: string;
  price: number;
  illustrationType: 'circle' | 'wave' | 'moon';
  sectors: Sector[];
}

export const SHOWS: Show[] = [
  {
    id: 1,
    title: 'HANEUL',
    date: 'Sáb, 14 nov 2026',
    location: 'Estádio do Morumbis · São Paulo',
    illustrationType: 'circle',
    description:
      'Sete vozes, um palco circular e um setlist que vai das baladas às coreografias de estádio.',
    category: 'K-POP · TURNÊ MUNDIAL',
    price: 240.00,
    sectors: [
      { id: 1, name: 'Pista', description: 'Em pé, próximo ao palco', fullPrice: 480, halfPrice: 240 },
      { id: 2, name: 'Cadeira', description: 'Assento numerado na arquibancada', fullPrice: 690, halfPrice: 345 },
      { id: 3, name: 'Camarote', description: 'Área exclusiva com open bar', fullPrice: 1250, halfPrice: 625 },
    ],
  },
  {
    id: 2,
    title: 'Maré Vermelha',
    date: 'Sex, 4 dez 2026',
    location: 'Jeunesse Arena · Rio de Janeiro',
    illustrationType: 'wave',
    description:
      'A turnê de lançamento do novo álbum com um show dinâmico e produção de luzes imersiva.',
    category: 'ROCK NACIONAL',
    price: 110.00,
    sectors: [
      { id: 4, name: 'Pista', description: 'Acesso geral à pista', fullPrice: 220, halfPrice: 110 },
      { id: 5, name: 'Cadeira Inferior', description: 'Visão privilegiada do palco', fullPrice: 340, halfPrice: 170 },
      { id: 6, name: 'Área VIP', description: 'Entrada antecipada e bar exclusivo', fullPrice: 580, halfPrice: 290 },
    ],
  },
  {
    id: 3,
    title: 'Os Lunares',
    date: 'Sáb, 23 jan 2027',
    location: 'Mineirão · Belo Horizonte',
    illustrationType: 'moon',
    description:
      'Uma noite especial reunindo os maiores sucessos da banda e participações surpresa.',
    category: 'INDIE POP',
    price: 90.00,
    sectors: [
      { id: 7, name: 'Pista', description: 'Em pé, pista comum', fullPrice: 180, halfPrice: 90 },
      { id: 8, name: 'Arquibancada', description: 'Assento livre nas laterais', fullPrice: 260, halfPrice: 130 },
      { id: 9, name: 'Camarote Lunar', description: 'Lounge elevado com vista frontal', fullPrice: 490, halfPrice: 245 },
    ],
  },
];