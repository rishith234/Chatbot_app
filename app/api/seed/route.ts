import { NextResponse } from 'next/server';
import { processDocument } from '../../../lib/db/actions';

export async function GET() {
  const sampleKnowledge = `
    Ragnetic is a powerful pattern for building decoupled multimodal RAG chatbots using Next.js and the Vercel AI SDK.
    It leverages Groq's LPUs for lightning-fast inference and Llama 3 Vision models for image analysis.
    The primary vector database recommended for Ragnetic is Supabase using the pgvector extension.
    For generative UI, Ragnetic renders interactive React components like Polls directly in the chat stream based on tool invocations.
    To deploy Ragnetic, push the repository to GitHub and import it into Vercel, ensuring all environment variables (GROQ_API_KEY, OPENAI_API_KEY, SUPABASE_URL) are set.
  `;

  try {
    const result = await processDocument(sampleKnowledge, { source: 'Ragnetic Documentation' });
    
    if (result.success) {
      return NextResponse.json({ message: 'Database successfully seeded with sample knowledge!', chunks: result.chunksProcessed });
    } else {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
