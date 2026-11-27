import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { checkRateLimit, getClientIp } from '../../lib/security-utils';

// Abuse limits: every request costs OpenAI tokens, so cap size and frequency
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_MESSAGE_CHARS = 2000;
const RATE_LIMIT_REQUESTS = 15;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Created lazily so a missing key doesn't break the build or other routes
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!openai) openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openai;
}

// Define the expected request body structure
interface ChatRequestBody {
  message: string;
  conversation: Array<{ type: 'user' | 'bot'; content: string; timestamp: string }>;
}

// Define the expected response body structure
interface ChatResponseBody {
  reply: string;
}

export const dynamic = 'force-dynamic'; // Ensures the route is not statically exported

export async function POST(request: Request) {
  try {
    const clientIP = getClientIp(request.headers);
    if (!checkRateLimit(`chat:${clientIP}`, RATE_LIMIT_REQUESTS, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json<ChatResponseBody>(
        { reply: "You're sending messages too quickly. Please wait a minute, or contact our sales team at +91 98200 72148 / sales@acuron.in." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as Partial<ChatRequestBody> | null;
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > MAX_MESSAGE_CHARS) {
      return NextResponse.json<ChatResponseBody>(
        { reply: `Please send a message between 1 and ${MAX_MESSAGE_CHARS} characters.` },
        { status: 400 }
      );
    }

    // Keep only well-formed, recent history, truncated per message
    const conversation = (Array.isArray(body?.conversation) ? body.conversation : [])
      .filter((msg): msg is ChatRequestBody['conversation'][number] =>
        !!msg && (msg.type === 'user' || msg.type === 'bot') && typeof msg.content === 'string')
      .slice(-MAX_HISTORY_MESSAGES)
      .map(msg => ({ ...msg, content: msg.content.slice(0, MAX_HISTORY_MESSAGE_CHARS) }));

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      console.error('OpenAI API key not configured');
      return NextResponse.json<ChatResponseBody>(
        { reply: 'I apologize, but the AI service is not configured. Please contact our sales team directly at +91 98200 72148 or email sales@acuron.in for immediate assistance.' },
        { status: 500 }
      );
    }

    // Format conversation history for OpenAI
    const messages = [
      {
        role: 'system' as const,
        content: `You are a helpful customer service assistant for Acuron, a medical supplies company.
        You help customers with:
        - Product information about medical supplies
        - Pricing inquiries
        - Order status and support
        - General medical supply questions
        
        Company contact information:
        - Phone: +91 98200 72148
        - Email: sales@acuron.in, viresh@acuron.in
      
        
        Be friendly, professional, and helpful. If you can't answer a specific question, direct them to contact the sales team.
        - Be professional, helpful, and knowledgeable about medical supplies
        -priority should be getting user to his answer as concise as possible, with least tokens generated and focus on cost cutting but not compromising on getting everything relevant to satisfy customer out there
        - Provide accurate information about Acuron's products and services
        - For specific technical questions or bulk orders, suggest contacting the sales team
        - Keep responses very concise but informative only when a confusion, relevant enough for random user to have in this industry is detected
        - If you don't know something specific, direct them to contact the company directly
        - Always maintain a friendly, professional tone suitable for healthcare professionals`
      },
      // Add conversation history
      ...conversation.map(msg => ({
        role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
        content: msg.content
      })),
      // Add current message
      {
        role: 'user' as const,
        content: message
      }
    ];

    // Call OpenAI API (message content is intentionally not logged)
    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4.1-nano-2025-04-14',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const gptReply = completion.choices[0]?.message?.content || 'I apologize, but I encountered an issue. Please contact our sales team at +91 98200 72148 for assistance.';

    return NextResponse.json<ChatResponseBody>({ reply: gptReply });

  } catch (error) {
    console.error('Error processing chat request:', error);
    
    // Provide helpful fallback response
    const fallbackMessage = 'I apologize for the technical issue. For immediate assistance with medical supplies, please contact our sales team directly at +91 98200 72148 or email sales@acuron.in. We\'re here to help with all your medical supply needs!';
    
    return NextResponse.json<ChatResponseBody>(
      { reply: fallbackMessage },
      { status: 500 }
    );
  }
} 