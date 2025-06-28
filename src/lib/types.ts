export type ElementType = 'text' | 'image' | 'video' | 'grid';

export interface Element {
  id: string;
  type: ElementType;
  content?: string;
  src?: string; // For images
  url?: string; // For videos
  style?: {
    fontWeight?: 'bold' | 'normal';
    fontStyle?: 'italic' | 'normal';
    textAlign?: 'left' | 'center' | 'right';
  };
  columns?: number;
}

export interface Block {
  id: string;
  elements: Element[];
}
