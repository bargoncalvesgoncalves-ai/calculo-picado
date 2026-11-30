export type DetectedItem = {
  brand: string | null;
  productName: string | null;
  quantityPacks: number | null;
  confidence: number;
  needsHumanReview: boolean;
};

/**
 * Ponto de integração do modelo de visão.
 * Na próxima etapa conectaremos um provedor real e enviaremos a imagem privada.
 * Não inventa contagem: resultado incerto deve permanecer pendente de revisão.
 */
export async function detectCigarettePacks(_imageUrl: string): Promise<DetectedItem> {
  return {
    brand: null,
    productName: null,
    quantityPacks: null,
    confidence: 0,
    needsHumanReview: true
  };
}
