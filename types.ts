export interface Hotspot {
  id: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  width: number; // Percentage
  height: number; // Percentage
  label: string;
  url: string;
  shape: 'circle' | 'rect';
  color?: string; // Hex code or tailwind color name
  icon?: string; // Icon identifier
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  EDITOR = 'EDITOR',
  EXPORT = 'EXPORT'
}

export interface GeneratedImage {
  base64: string;
  mimeType: string;
}

export const AVAILABLE_ICONS = [
  { id: 'none', label: 'None' },
  { id: 'info', label: 'Info' },
  { id: 'link', label: 'Link' },
  { id: 'map-pin', label: 'Pin' },
  { id: 'star', label: 'Star' },
  { id: 'arrow-right', label: 'Arrow' },
  { id: 'shopping-bag', label: 'Shop' },
  { id: 'video', label: 'Video' }
];

export const AVAILABLE_COLORS = [
  { id: 'blue', hex: '#60a5fa', tailwind: 'blue-400' },
  { id: 'purple', hex: '#c084fc', tailwind: 'purple-400' },
  { id: 'green', hex: '#4ade80', tailwind: 'green-400' },
  { id: 'red', hex: '#f87171', tailwind: 'red-400' },
  { id: 'amber', hex: '#fbbf24', tailwind: 'amber-400' },
  { id: 'pink', hex: '#f472b6', tailwind: 'pink-400' },
  { id: 'cyan', hex: '#22d3ee', tailwind: 'cyan-400' }
];