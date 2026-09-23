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
  NATURE = 'Nature & animaux',
  LEGENDS = 'Légendes anciennes',
  DAILY_LIFE = 'Vie quotidienne',
  MAGIC = 'Magie'
}