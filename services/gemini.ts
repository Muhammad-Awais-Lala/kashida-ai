
import { GoogleGenAI } from "@google/genai";
import { Culture, GenerationConfig, Motif } from "../types";
import { MOTIFS } from "../constants";

export const generateTextilePattern = async (config: GenerationConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const allAvailableMotifs = [...MOTIFS, ...(config.customMotifs || [])];
  const selectedMotifs = allAvailableMotifs.filter(m => config.motifIds.includes(m.id));
  
  if (selectedMotifs.length === 0) throw new Error("No motifs selected for synthesis.");

  let coreInstruction = "";
  let culturalContext = "";
  let parts: any[] = [];

  const firstMotif = selectedMotifs[0];

  // Signature Design Handling (Check if first motif is a signature fusion)
  if (firstMotif.id.startsWith('fusion_design_')) {
    const isWatercolor = ['fusion_design_1', 'fusion_design_2', 'fusion_design_4'].includes(firstMotif.id);
    coreInstruction = `Act as a world-class textile artisan. Create the signature design: "${firstMotif.name}".
    
    SPECIFICATION:
    ${firstMotif.description}
    
    ARTISTIC STYLE:
    ${isWatercolor 
      ? 'Render in an expressive watercolor medium with soft edges and pigment bleeding.' 
      : 'Render in vibrant, opaque poster colors with sharp outlines.'}
      
    MANDATORY CULTURAL ACCURACY:
    - If Mughal: Use authentic curved arch silhouettes.
    - If Chinese: Use accurate pagoda details or lattice patterns.
    - If Ajrak: Use precise geometric block-print logic.`;
  } 
  // Custom Silk Road Synthesis (Fusion Culture or multiple motifs)
  else if (config.culture === Culture.FUSION || selectedMotifs.length > 1) {
    const pakistaniMotifs = selectedMotifs.filter(m => m.culture === Culture.PAKISTAN);
    const chineseMotifs = selectedMotifs.filter(m => m.culture === Culture.CHINA);

    coreInstruction = `Act as a master weaver on the Silk Road commissioned to create a "Silk Road Synthesis" masterpiece. 
    You must intertwine multiple ancestral traditions into a single cohesive textile tile.
    
    SELECTED MOTIFS:
    ${selectedMotifs.map(m => `- ${m.name}: ${m.description}`).join('\n')}
    
    SYNTHESIS CONCEPT:
    Create a hybrid visual language where motifs don't just sit adjacent, but evolve into new forms. 
    ${pakistaniMotifs.length > 0 ? `Use the structural integrity and geometric logic of ${pakistaniMotifs.map(m => m.name).join(', ')}.` : ''}
    ${chineseMotifs.length > 0 ? `Infill these structures with the fluid, auspicious ornamentation of ${chineseMotifs.map(m => m.name).join(', ')}.` : ''}
    
    The result should be an evolution: e.g., a Paisley teardrop composed of Blue & White porcelain lattices, or Mughal arches interwoven with Lucky Clouds.`;

    culturalContext = `Blend the matte, tactile grain of South Asian woodblocks with the luminous, fluid finish of East Asian silk arts.`;
  } 
  // Standard Single Culture Synthesis
  else {
    culturalContext = config.culture === Culture.PAKISTAN 
      ? "Focus on authentic South Asian aesthetics: Mughal arches, Paisley (Butta), and Sindhi Ajrak."
      : "Focus on authentic East Asian aesthetics: fluid Peonies, Lucky Clouds (Xiangyun), and Ming porcelain.";
    
    coreInstruction = `Design a high-fidelity ${config.culture} textile tile synthesizing these elements:
    ${selectedMotifs.map(m => `- ${m.name}: ${m.description}`).join('\n')}`;
  }

  // Attach images from selected motifs to the prompt
  selectedMotifs.forEach(motif => {
    if (motif.imageData) {
      parts.push({
        inlineData: { mimeType: "image/png", data: motif.imageData.split(',')[1] }
      });
    }
  });

  const repeatLogic = {
    'Grid': 'Align motifs in a standard rectangular grid.',
    'Half-Drop': 'Arrange in a half-drop repeat (vertical shift 50%).',
    'Brick': 'Arrange in a brick repeat (horizontal offset 50%).'
  }[config.repeatType];

  const promptEngineResponse = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `${coreInstruction}
    
    ${culturalContext}
    COLOR PALETTE: Apply the "${config.colorPalette}" palette.
    Complexity: ${config.complexity}.
    Repeat Logic: ${config.repeatType}. ${repeatLogic}
    
    TECHNICAL REQUIREMENTS:
    1. Flat, 2D top-down view of a single seamless tile.
    2. Zero perspective or 3D shadows.
    3. Isolated on a clean background for textile production.`,
  });

  const refinedPrompt = promptEngineResponse.text || `Artisan ${config.culture} pattern synthesis.`;

  parts.push({ text: refinedPrompt });
  
  if (config.sourceImage) {
    const base64Data = config.sourceImage.split(',')[1];
    parts.unshift({
      inlineData: { mimeType: "image/png", data: base64Data },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: { aspectRatio: "1:1" },
    },
  });

  let outputBase64 = "";
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        outputBase64 = part.inlineData.data;
        break;
      }
    }
  }

  if (!outputBase64) throw new Error("Synthesis failed. Please adjust motifs.");
  return `data:image/png;base64,${outputBase64}`;
};
