export interface Note {
  id: string;
  subject: 'physics' | 'chemistry';
  n: number;
  file: string;
  date: string;
  chapter: string;
  title: string;
  keywords: string;
}

export const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
