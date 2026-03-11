
import { StylePreset } from './types';

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'hyper-realistic',
    name: 'Ultra Realista',
    description: 'Texturas detalhadas e luz real.',
    promptSuffix: 'super realistic 3D render, hyper-detailed textures, ray tracing, cinematic lighting, 8k resolution, photorealistic, octane render, unreal engine 5 style',
    thumbnail: 'https://picsum.photos/seed/realistic/200/200'
  },
  {
    id: 'futuristic-tech',
    name: 'Tech Futurista',
    description: 'Neon e design cibernético.',
    promptSuffix: 'cyberpunk aesthetic, glowing neon lights, futuristic high-tech surface, 3d digital art, sleek metallic textures, vibrant colors, volumetric lighting',
    thumbnail: 'https://picsum.photos/seed/tech/200/200'
  },
  {
    id: 'abstract-3d',
    name: 'Abstrato 3D',
    description: 'Formas geométricas fluidas.',
    promptSuffix: 'abstract 3D liquid shapes, glassmorphism, soft gradients, minimal composition, clean professional render, subsurface scattering, elegant forms',
    thumbnail: 'https://picsum.photos/seed/abstract/200/200'
  },
  {
    id: 'nature-macro',
    name: 'Macro Natureza',
    description: 'Close-ups da natureza em 3D.',
    promptSuffix: 'macro photography style, ultra-detailed nature elements, soft bokeh background, organic textures, dew drops, sunlight filtering through, 3D hyper-realism',
    thumbnail: 'https://picsum.photos/seed/nature/200/200'
  }
];
