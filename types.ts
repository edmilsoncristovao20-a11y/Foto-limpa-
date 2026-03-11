
export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  promptSuffix: string;
  thumbnail: string;
}

export interface LightingConfig {
  direction: 'frontal' | 'lateral' | 'superior' | 'contra-luz' | 'estúdio';
  color: 'natural' | 'fria (azul)' | 'quente (dourada)' | 'neon' | 'sunset';
  intensity: number; // 0 to 100
}

export interface CameraConfig {
  angle: 'nível do olho' | 'ângulo baixo' | 'ângulo alto' | 'vista aérea' | 'macro';
  zoom: 'close-up' | 'médio' | 'amplo';
  fov: 'padrão' | 'grande angular' | 'olho de peixe';
}
