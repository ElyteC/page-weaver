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
  width?: number; // As a percentage
}

export interface Block {
  id: string;
  elements: Element[];
  minHeight?: number; // In pixels
  width?: number; // Content width as percentage
  opacity?: number; // Block background opacity
  bgImage?: string | null; // Data URI for image background
  bgVideo?: string | null; // Data URI for video background
}
