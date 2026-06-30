'use server';

import { supabase } from '../supabase';
import { google } from '@ai-sdk/google';
import { embedMany } from 'ai';

// A simple text chunker (in production, use Langchain or similar)
function chunkText(text: string, chunkSize: number = 1000): string[] {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function processDocument(content: string, metadata: any = {}) {
  try {
    // 1. Chunk the document
    const chunks = chunkText(content);

    // 2. Generate embeddings for all chunks using Google Generative AI (fallback to dummy vectors if out of quota)
    let embeddings: number[][] = [];
    try {
      const result = await embedMany({
        model: google.textEmbeddingModel('gemini-embedding-2'),
        values: chunks,
      });
      embeddings = result.embeddings;
    } catch (embedErr: any) {
      console.warn('[processDocument] Embedding generation failed (out of quota), using dummy vectors for text search fallback:', embedErr?.message || embedErr);
      embeddings = chunks.map(() => new Array(768).fill(0));
    }

    // 3. Store in Supabase
    const records = chunks.map((chunk, i) => ({
      content: chunk,
      embedding: embeddings[i],
      metadata,
    }));
    
    const { error } = await supabase.from('documents').insert(records);
    if (error) throw error;

    console.log(`Processed ${chunks.length} chunks successfully.`);
    return { success: true, chunksProcessed: chunks.length };
  } catch (error: any) {
    console.error('Error processing document:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    return { success: false, error: error?.message || 'Failed to process document' };
  }
}
