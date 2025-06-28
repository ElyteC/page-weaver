export type ElementType = 'text' | 'image' | 'video' | 'grid';

export interface Element {
  id: string;
  type: ElementType;
  content?: string;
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
