// Simple in-memory vector store for trade memories
// In production, use Qdrant, Weaviate, or Pinecone

export interface VectorEmbedding {
  id: string;
  vector: number[];
  metadata: Record<string, any>;
  timestamp: Date;
}

export class VectorStore {
  private store: Map<string, VectorEmbedding> = new Map();

  async addEmbedding(id: string, vector: number[], metadata: Record<string, any>): Promise<void> {
    this.store.set(id, {
      id,
      vector,
      metadata,
      timestamp: new Date(),
    });
  }

  async search(queryVector: number[], limit: number = 5): Promise<VectorEmbedding[]> {
    const results: Array<{ embedding: VectorEmbedding; similarity: number }> = [];

    for (const embedding of this.store.values()) {
      const similarity = this.cosineSimilarity(queryVector, embedding.vector);
      results.push({ embedding, similarity });
    }

    // Sort by similarity descending
    results.sort((a, b) => b.similarity - a.similarity);

    return results.slice(0, limit).map(r => r.embedding);
  }

  async getById(id: string): Promise<VectorEmbedding | null> {
    return this.store.get(id) || null;
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  async clear(): Promise<void> {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }

  // Cosine similarity calculation
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // Simple text to vector conversion (for demo purposes)
  // In production, use OpenAI embeddings or similar
  textToVector(text: string): number[] {
    const vector = new Array(128).fill(0);

    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      const index = charCode % 128;
      vector[index] += 1;
    }

    // Normalize
    const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map(val => val / (norm || 1));
  }
}

let vectorStoreInstance: VectorStore | null = null;

export function getVectorStore(): VectorStore {
  if (!vectorStoreInstance) {
    vectorStoreInstance = new VectorStore();
  }
  return vectorStoreInstance;
}
