import { tool, jsonSchema } from 'ai';
import { supabase } from '../supabase';
import { google } from '@ai-sdk/google';
import { embed } from 'ai';


export const tools = {
  getInformation: tool({
    description: 'Search the knowledge base for information to answer the user query based on stored documents.',
    parameters: jsonSchema<{ query: string }>({
      type: 'object',
      properties: {
        query: { type: 'string', description: 'The search query or question to find information about.' },
      },
      required: ['query'],
    }),
    execute: async ({ query }) => {
      try {
        let data: any[] = [];
        let error: any = null;

        try {
          // 1. Create an embedding of the query using Gemini
          const { embedding } = await embed({
            model: google.textEmbeddingModel('gemini-embedding-2'),
            value: query,
          });

          // 2. Query Supabase pgvector
          const result = await supabase.rpc('match_documents', {
            query_embedding: embedding,
            match_threshold: 0.50,
            match_count: 5,
          });
          data = result.data || [];
          error = result.error;
        } catch (embedErr: any) {
          console.warn('[getInformation] Embedding/RPC failed, falling back to text search:', embedErr?.message || embedErr);
          
          // Fallback 1: Direct case-insensitive phrase search
          const result = await supabase
            .from('documents')
            .select('id, content, metadata')
            .ilike('content', `%${query}%`)
            .limit(5);
            
          data = result.data || [];
          error = result.error;

          // Fallback 2: If no direct match, split into words and search for any word matching (keyword search)
          if ((!data || data.length === 0) && !error) {
            const words = query
              .replace(/[^\w\s]/g, '') // remove punctuation
              .split(/\s+/)
              .filter(w => w.length > 2); // only words longer than 2 chars
              
            if (words.length > 0) {
              const orFilter = words.map(w => `content.ilike.%${w}%`).join(',');
              const wordResult = await supabase
                .from('documents')
                .select('id, content, metadata')
                .or(orFilter)
                .limit(5);
              data = wordResult.data || [];
              error = wordResult.error;
            }
          }
        }

        if (error) {
          console.error('[getInformation] Search error:', JSON.stringify(error));
          return `Knowledge base search failed: ${error.message || JSON.stringify(error)}`;
        }

        if (!data || data.length === 0) {
          return 'No relevant information found in the knowledge base for this query.';
        }

        return {
          results: data,
          query,
        };
      } catch (err: any) {
        console.error('[getInformation] Exception:', err?.message, JSON.stringify(err, Object.getOwnPropertyNames(err)));
        return `Knowledge base search failed: ${err?.message || 'Unknown error'}`;
      }
    },
  }),

  // Generative UI Tool: This tool will be intercepted by the frontend to render an interactive Poll component
  createPoll: tool({
    description: 'Create an interactive poll for the user to vote on options.',
    parameters: jsonSchema<{ question: string; options: string[] }>({
      type: 'object',
      properties: {
        question: { type: 'string', description: 'The question for the poll' },
        options: { type: 'array', items: { type: 'string' }, description: 'The options to vote on (minimum 2)' },
      },
      required: ['question', 'options'],
    }),
    execute: async ({ question, options }) => {
      // This function executes on the server, returning the data needed for the client to render the UI.
      return {
        id: Math.random().toString(36).substring(7),
        question,
        options: options.map(opt => ({ text: opt, votes: 0 })),
        status: 'active'
      };
    }
  })
};
