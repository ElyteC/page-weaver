export type ElementType = 'text' | 'image' | 'video' | 'grid';

export interface Element {
  id: string;
  type: ElementType;
  position: { // As percentages
    x: number;
    y: number;
  };
  size: { // As percentages
    width: number;
    height: number;
  };
  zIndex?: number;
  content?: string;
  src?: string; // For images and uploaded videos
  url?: string; // For video URLs
  link?: string; // For element links
  style?: {
    // Text styles
    fontWeight?: 'bold' | 'normal';
    fontStyle?: 'italic' | 'normal';
    textAlign?: 'left' | 'center' | 'right';
    fontFamily?: string;
    fontSize?: number;
    // Grid styles
    gridBgImage?: string | null;
    gridBgColor?: string | null;
    gridBgOpacity?: number;
    gridColumnGap?: number;
    gridColumnBorderColor?: string;
    gridColumnBorderWidth?: number;
    gridColumnBorderStyle?: 'solid' | 'dashed';
  };
  columns?: number;
}

export interface Block {
  id: string;
  elements: Element[];
  minHeight?: number; // In pixels
  width?: number; // Content width as percentage
  opacity?: number; // Block background opacity
  bgImage?: string | null; // Data URI for image background
  bgVideo?: string | null; // Data URI for video background
  marginTop?: number; // In pixels
  marginBottom?: number; // In pixels
}

export interface MenuItem {
  id:string;
  name: string;
  path: string;
  subItems: MenuItem[];
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
}

export interface CompanyLink {
  id: string;
  name: string;
  url: string;
}
