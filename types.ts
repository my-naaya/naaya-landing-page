export interface StoryParams {
  culture: string;
  theme: string;
}

export interface StoryResponse {
  content: string;
}

export enum CultureOption {
  JAPAN = 'Japon',
  MALI = 'Mali',
  PERU = 'Pérou',
  NORWAY = 'Norvège'
}

export enum ThemeOption {
  NATURE = 'Nature & Animaux',
  LEGENDS = 'Légendes Anciennes',
  DAILY_LIFE = 'Vie Quotidienne',
  MAGIC = 'Magie'
}