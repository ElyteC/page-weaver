import type { FontOption } from "./types";

export const defaultFont: FontOption = {
  name: 'Default',
  value: 'default-font',
  family: 'Arial, sans-serif',
  className: 'font-body',
  isCustom: false,
  variants: [],
};

export const fontOptions: FontOption[] = [
  defaultFont,
];
