
export enum Culture {
  PAKISTAN = 'Pakistan',
  CHINA = 'China',
  FUSION = 'Fusion'
}

export interface Motif {
  id: string;
  name: string;
  description: string;
  culture: Culture;
  previewUrl?: string;
  imageData?: string; // Base64 data for custom motifs
  isCustom?: boolean; // Flag to identify user-uploaded motifs
}

export interface ColorPalette {
  name: string;
  colors: string[];
}

export interface GeneratedPattern {
  id: string;
  imageUrl: string;
  prompt: string;
  culture: Culture;
  motif: string;
  timestamp: number;
}

export interface GenerationConfig {
  culture: Culture;
  motifIds: string[]; // Changed from single motifId to support multi-motif selection
  colorPalette: string;
  complexity: 'Simple' | 'Medium' | 'Intricate';
  repeatType: 'Grid' | 'Half-Drop' | 'Brick';
  sourceImage?: string; // Base64 encoded image for Image-to-Image
  customMotifs?: Motif[]; // Pass the custom motifs to the generator
}
