export type ElementType = 'text' | 'image' | 'video' | 'grid' | 'line' | 'arrow' | 'square' | 'circle';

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
  rotation?: number; // For element rotation in degrees
  zIndex?: number;
  content?: string; // Can be plain text or HTML for rich text
  src?: string; // For images and uploaded videos
  url?: string; // For video URLs
  link?: string; // For element links
  lockAspectRatio?: boolean;
  style?: {
    // Text styles that apply to the whole element
    textAlign?: 'left' | 'center' | 'right';
    fontSize?: number;

    // The properties below are for rich text and are now part of the `content` HTML
    // They are kept for potential backward compatibility or other uses but are not the primary styling method for text.
    fontWeight?: 'bold' | 'normal';
    fontStyle?: 'italic' | 'normal';
    fontFamily?: string;
    color?: string;

    // Grid styles
    gridBgImage?: string | null;
    gridBgColor?: string | null;
    gridBgOpacity?: number;
    gridColumnGap?: number;
    gridColumnBorderColor?: string;
    gridColumnBorderWidth?: number;
    gridColumnBorderStyle?: 'solid' | 'dashed';
    
    // Shape styles
    strokeColor?: string;
    strokeWidth?: number;
    fillColor?: string;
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
