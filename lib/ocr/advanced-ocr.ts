import Tesseract from 'tesseract.js';
import sharp from 'sharp';

export interface OCRResult {
  text: string;
  confidence: number;
  bbox?: { x: number; y: number; width: number; height: number }[];
  numbers?: number[];
  timestamp: Date;
}

export interface OrderFlowData {
  price: number;
  bidVolume: number;
  askVolume: number;
  delta: number;
  timestamp: Date;
}

export class AdvancedOCREngine {
  private tesseractWorker: Tesseract.Worker | null = null;

  async initialize(): Promise<void> {
    if (!this.tesseractWorker) {
      this.tesseractWorker = await Tesseract.createWorker('eng', 1, {
        logger: () => {},
      });
      await this.tesseractWorker.setParameters({
        tessedit_char_whitelist: '0123456789.,+-$%',
        tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT,
      });
    }
  }

  async preprocessImage(imageBuffer: Buffer): Promise<Buffer> {
    try {
      // Advanced preprocessing pipeline
      const processed = await sharp(imageBuffer)
        .greyscale()
        .normalize()
        .sharpen({ sigma: 1.5 })
        .threshold(128)
        .median(3)
        .toBuffer();

      return processed;
    } catch (error) {
      console.error('Image preprocessing error:', error);
      return imageBuffer;
    }
  }

  async extractText(imageBuffer: Buffer): Promise<OCRResult> {
    await this.initialize();

    try {
      const preprocessed = await this.preprocessImage(imageBuffer);

      const { data } = await this.tesseractWorker!.recognize(preprocessed);

      const numbers = this.extractNumbers(data.text);

      return {
        text: data.text,
        confidence: data.confidence,
        numbers,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('OCR extraction error:', error);
      throw new Error('OCR processing failed');
    }
  }

  extractNumbers(text: string): number[] {
    const numberRegex = /[-+]?\d*\.?\d+/g;
    const matches = text.match(numberRegex);
    return matches ? matches.map(Number).filter(n => !isNaN(n)) : [];
  }

  async extractOrderFlow(imageBuffer: Buffer): Promise<OrderFlowData[]> {
    const result = await this.extractText(imageBuffer);
    const numbers = result.numbers || [];

    const orderFlowData: OrderFlowData[] = [];

    // Parse order flow assuming format: Price, Bid, Ask, Delta
    for (let i = 0; i < numbers.length - 3; i += 4) {
      orderFlowData.push({
        price: numbers[i],
        bidVolume: numbers[i + 1],
        askVolume: numbers[i + 2],
        delta: numbers[i + 3],
        timestamp: new Date(),
      });
    }

    return orderFlowData;
  }

  async detectKeyLevels(imageBuffer: Buffer): Promise<{ support: number[]; resistance: number[] }> {
    const orderFlow = await this.extractOrderFlow(imageBuffer);

    if (orderFlow.length === 0) {
      return { support: [], resistance: [] };
    }

    // Simple clustering algorithm for key levels
    const prices = orderFlow.map(d => d.price).sort((a, b) => a - b);
    const volumes = orderFlow.map(d => Math.abs(d.delta));

    const maxVolume = Math.max(...volumes);
    const significantLevels = orderFlow
      .filter(d => Math.abs(d.delta) > maxVolume * 0.6)
      .map(d => d.price);

    const support = significantLevels.filter((_, i) => i % 2 === 0);
    const resistance = significantLevels.filter((_, i) => i % 2 === 1);

    return { support, resistance };
  }

  async cleanup(): Promise<void> {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
      this.tesseractWorker = null;
    }
  }
}

// Singleton instance
let ocrInstance: AdvancedOCREngine | null = null;

export function getOCREngine(): AdvancedOCREngine {
  if (!ocrInstance) {
    ocrInstance = new AdvancedOCREngine();
  }
  return ocrInstance;
}
