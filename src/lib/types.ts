export type ElementType = 'text' | 'image' | 'video' | 'grid' | 'line' | 'arrow' | 'square' | 'circle';

export interface ElementViewSpecific {
  position?: { x: number; y: number };
  size?: { width: number; height: number };
  rotation?: number;
  style?: Partial<Element['style']>;
  hidden?: boolean;
}

export interface Element {
  id: string;
  type: ElementType;
  
  // Base properties (used for Desktop)
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  rotation?: number;
  zIndex?: number;
  content?: string;
  src?: string;
  url?: string;
  link?: string;
  lockAspectRatio?: boolean;
  style?: {
    textAlign?: 'left' | 'center' | 'right';
    fontSize?: number;
    fontWeight?: 'bold' | 'normal';
    fontStyle?: 'italic' | 'normal';
    fontFamily?: string;
    color?: string;
    gridBgImage?: string | null;
    gridBgColor?: string | null;
    gridBgOpacity?: number;
    gridColumnGap?: number;
    gridColumnBorderColor?: string;
    gridColumnBorderWidth?: number;
    gridColumnBorderStyle?: 'solid' | 'dashed';
    strokeColor?: string;
    strokeWidth?: number;
    fillColor?: string;
  };
  columns?: number;
  
  // View-specific overrides
  viewOverrides?: {
    tablet?: Partial<ElementViewSpecific>;
    mobile?: Partial<ElementViewSpecific>;
  };
}

export interface Block {
  id: string;
  elements: Element[];
  minHeight?: number; // In pixels
  width?: number; // Content width as percentage
  opacity?: number; // Block background opacity
  bgImage?: string | null; // Data URI for image background
  bgVideo?: string | null; // Data URI for video background
  bgColor?: string | null;
  marginTop?: number; // In pixels
  marginBottom?: number; // In pixels
}

export interface MenuItem {
  id:string;
  name: string;
  path: string;
  subItems: MenuItem[];
}

export interface FontVariant {
  weight: string;
  style: string;
  src: string;
}

export interface FontOption {
  name: string;
  value: string;
  family: string;
  className: string;
  isCustom: boolean;
  variants?: FontVariant[];
}

export interface Theme {
  headerBg: string | null;
  headerBgImage: string | null;
  headerBgVideo: string | null;
  headerOpacity: number;
  footerBg: string | null;
  footerBgImage: string | null;
  footerBgVideo: string | null;
  footerOpacity: number;
  blockBg: string | null;
  pageOpacity: number;
  pageSkin: string | null;
  pageVideoSkin: string | null;
  logoSrc: string | null;
  logoWidth: number;
  logoHeight: number;
  titleText: string;
  titleFont: string;
  titleSize: number;
  titleWeight: 'bold' | 'normal';
  titleStyle: 'italic' | 'normal';
  titleColor?: string;
  menuFontFamily?: string;
  menuFontColor?: string;
  menuFontSize?: number;
  menuJustifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
}
