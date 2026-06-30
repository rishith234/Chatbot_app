import { NextResponse } from 'next/server';
import { PDFParse } from 'pdf-parse';
import { processDocument } from '../../../lib/db/actions';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Read the file into a buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse the PDF
    const parser = new PDFParse({ data: buffer });
    const data = await parser.getText();
    const textContent = data.text;

    if (!textContent || textContent.trim().length === 0) {
      return NextResponse.json({ error: 'No readable text found in PDF' }, { status: 400 });
    }

    // Process the document and store embeddings in Supabase
    const metadata = { source: file.name, type: 'pdf' };
    const result = await processDocument(textContent, metadata);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `Processed ${result.chunksProcessed} chunks successfully`,
      chunks: result.chunksProcessed
    });
  } catch (error: any) {
    console.error('PDF Upload Error:', error);
    return NextResponse.json({ error: error.message || 'Error processing PDF' }, { status: 500 });
  }
}
