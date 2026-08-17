import { LayerColorTheme } from '../types';

export const COLOR_THEMES: LayerColorTheme[] = [
  {
    id: 'authentic-toy',
    name: 'Authentic Toy Blocks (Original)',
    description: 'The classic vibrant colors of the physical brick puzzle blocks.',
    layerColors: {
      1: '#f97316',
      2: '#a855f7',
      3: '#3b82f6',
      4: '#14b8a6',
      5: '#eab308',
    },
    specialColors: {
      'brick-a': '#84cc16', // Lime Green
      'brick-b': '#8b5cf6', // Purple
      'brick-c': '#22c55e', // Kelly Green
      'brick-d': '#f97316', // Orange
      'brick-e': '#ef4444', // Red
      'brick-f': '#eab308', // Yellow
      'brick-g': '#ec4899', // Pink
      'brick-h': '#0d9488', // Dark Teal
      'brick-i': '#06b6d4', // Teal/Cyan
      'brick-j': '#facc15', // Yellow/Gold
    }
  },
  {
    id: 'layer-spectrum',
    name: 'Layer Spectrum (Multi-Color)',
    description: 'Each layer is highlighted with a distinct vibrant architectural hue.',
    layerColors: {
      1: '#E05A47', // Layer 1 (Bottom): Warm Terracotta / Coral
      2: '#10B981', // Layer 2: Emerald Green
      3: '#3B82F6', // Layer 3: Vibrant Cobalt Blue
      4: '#8B5CF6', // Layer 4: Royal Amethyst Purple
      5: '#EC4899', // Layer 5 (Top): Vibrant Rose Pink
    },
    specialColors: {
      'brick-j': '#8B5CF6',
      'brick-i': '#3B82F6',
      'brick-h': '#A78BFA',
      'brick-e': '#7C3AED',
      'brick-b': '#DC2626', // Brick B is Red
      'brick-g': '#F97316',
      'brick-a': '#059669',
      'brick-d': '#14B8A6',
      'brick-f': '#F59E0B',
      'brick-c': '#E11D48',
    }
  },
  {
    id: 'reference-teal',
    name: 'Photo Studio Teal (Original)',
    description: 'The exact matte petroleum teal / slate finish from the 3D model reference photo.',
    layerColors: {
      1: '#1E5564', // Deepest Base Teal
      2: '#286877', // Lower Mid Teal
      3: '#347C8C', // Mid Teal
      4: '#3D8B9C', // Upper Mid Teal
      5: '#489DAC', // Top Surface Teal
    },
    specialColors: {
      'brick-j': '#3C8494',
      'brick-i': '#347C8C',
      'brick-h': '#3A8292',
      'brick-e': '#4392A3',
      'brick-b': '#DC2626', // Brick B in vibrant accent Red
      'brick-g': '#205B6A',
      'brick-a': '#286877',
      'brick-d': '#266270',
      'brick-f': '#1B5260',
      'brick-c': '#164855',
    }
  },
  {
    id: 'nordic-pastels',
    name: 'Nordic Ceramic Pastels',
    description: 'Soft matte designer clay tones with gentle contrast.',
    layerColors: {
      1: '#E07A5F', // Rose Clay
      2: '#81B29A', // Sage Mint
      3: '#3D5A80', // Slate Denim
      4: '#E9C46A', // Golden Ochre
      5: '#F2CC8F', // Warm Cream Ochre
    },
    specialColors: {
      'brick-j': '#F4A261',
      'brick-i': '#457B9D',
      'brick-h': '#E76F51',
      'brick-e': '#2A9D8F',
      'brick-b': '#EF4444', // Brick B is Red
      'brick-g': '#E9C46A',
      'brick-a': '#81B29A',
      'brick-d': '#6A994E',
      'brick-f': '#E07A5F',
      'brick-c': '#C85A3F',
    }
  },
  {
    id: 'clay-terracotta',
    name: 'Architectural Clay & Concrete',
    description: 'Earth-baked bricks, sandstone, and raw concrete.',
    layerColors: {
      1: '#B85042', // Baked Brick Red
      2: '#E7E8D1', // Sandstone Cream
      3: '#A7BEAE', // Pistachio Clay
      4: '#7D9D8B', // Forest Sage
      5: '#5B7065', // Dark Forest Slate
    },
    specialColors: {
      'brick-j': '#5B7065',
      'brick-i': '#A7BEAE',
      'brick-h': '#7D9D8B',
      'brick-e': '#4A5B53',
      'brick-b': '#DC2626', // Brick B is Red
      'brick-g': '#993D31',
      'brick-a': '#B85042',
      'brick-d': '#C28B58',
      'brick-f': '#8C3226',
      'brick-c': '#742318',
    }
  },
  {
    id: 'bauhaus-primary',
    name: 'Bauhaus Modernist',
    description: 'High contrast iconic Bauhaus primary & bold neutral tones.',
    layerColors: {
      1: '#DC2626', // Deep Red
      2: '#F59E0B', // Warm Yellow
      3: '#2563EB', // Ultramarine Blue
      4: '#475569', // Slate Gray
      5: '#18181B', // Charcoal Slate
    },
    specialColors: {
      'brick-j': '#1E293B',
      'brick-i': '#2563EB',
      'brick-h': '#3B82F6',
      'brick-e': '#0F172A',
      'brick-b': '#DC2626', // Brick B is Red
      'brick-g': '#B91C1C',
      'brick-a': '#DC2626',
      'brick-d': '#D97706',
      'brick-f': '#991B1B',
      'brick-c': '#7F1D1D',
    }
  },
  {
    id: 'cyber-neon',
    name: 'Cyberpunk Fluorescent',
    description: 'High voltage luminescent futuristic bricks.',
    layerColors: {
      1: '#EC4899', // Hot Pink
      2: '#06B6D4', // Cyan Laser
      3: '#84CC16', // Acid Lime
      4: '#A855F7', // Neon Violet
      5: '#8B5CF6', // Electric Purple
    },
    specialColors: {
      'brick-j': '#8B5CF6',
      'brick-i': '#84CC16',
      'brick-h': '#A855F7',
      'brick-e': '#6366F1',
      'brick-b': '#EF4444', // Brick B is Red
      'brick-g': '#F43F5E',
      'brick-a': '#EC4899',
      'brick-d': '#0891B2',
      'brick-f': '#D946EF',
      'brick-c': '#C026D3',
    }
  }
];
