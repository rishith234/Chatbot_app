# Live Demo - https://chatbot-app-tau-nine.vercel.app/
# Glass-AI – Multimodal RAG Chatbot

Glass-AI is a multimodal chatbot built with Next.js, the Vercel AI SDK, Groq LLMs, and Supabase pgvector. It combines Retrieval-Augmented Generation (RAG) with image understanding, allowing users to ask questions, upload PDFs as a knowledge source, and interact with images through a single chat interface.

## Features

* Fast chat responses using Groq's Llama models.
* Upload PDF documents and use them as a knowledge base.
* Retrieve relevant information from Supabase pgvector using semantic search.
* Image understanding with Groq's vision model.
* Interactive React components, such as polls, rendered directly in the chat.
* Dark and light mode support.
* Edit previous messages and regenerate responses.
* Modern UI built with Tailwind CSS and Framer Motion.

---

## Architecture

```text
User
   │
   ▼
Next.js Frontend
   │
   ▼
API Routes
   │
   ├── Chat Requests
   │      │
   │      ├── Text → RAG Pipeline
   │      └── Image → Vision Model
   │
   ▼
AI Tools
   │
   ├── Retrieve relevant documents
   ├── Generate embeddings
   └── Create interactive UI
   │
   ▼
Supabase pgvector
```

---

## Project Structure

```text
chatbot/
├── app/
│   ├── api/
│   ├── components/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── ai/
│   ├── db/
│   └── supabase.ts
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## Local Setup

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env.local` file and add the following variables.

```env
GROQ_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
OPENAI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

**Purpose of each key**

* **GROQ_API_KEY** – Used for chat completion and image understanding.
* **GOOGLE_GENERATIVE_AI_API_KEY** – Generates embeddings for the RAG pipeline.
* **OPENAI_API_KEY** – Included for future integration but not currently used.
* **Supabase keys** – Used to connect the application to the vector database.

---

## Database Setup

Enable the `pgvector` extension and create the required table and similarity search function in Supabase.

The `documents` table stores:

* Document content
* Metadata
* Embedding vectors

The similarity search function compares the user's query embedding with stored document embeddings and returns the most relevant results.

Since this project uses Google's `gemini-embedding-2` model, the embedding dimension is **768**.

---

## Running the Project

Start the development server.

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

To add sample data for testing, visit:

```text
http://localhost:3000/api/seed
```

---

## Testing

### PDF-based Question Answering

1. Upload a PDF.
2. The document is automatically processed into chunks.
3. Embeddings are generated and stored in Supabase.
4. Ask questions related to the uploaded document.

### Image Analysis

Upload an image and ask questions about it. The request is processed using Groq's vision model.

### Interactive Components

Ask the chatbot to create a poll. Instead of returning plain text, an interactive React component is rendered within the conversation.

### Theme Switching

Use the theme toggle in the header to switch between dark and light modes.

---

## Tech Stack

| Category        | Technology                |
| --------------- | ------------------------- |
| Frontend        | Next.js 16                |
| AI SDK          | Vercel AI SDK             |
| Chat Model      | Groq Llama 3.1 8B Instant |
| Vision Model    | Groq Llama 4 Scout        |
| Embeddings      | Google Gemini Embedding 2 |
| Vector Database | Supabase pgvector         |
| PDF Processing  | pdf-parse                 |
| Styling         | Tailwind CSS              |
| Animations      | Framer Motion             |
| Icons           | Lucide React              |

---
