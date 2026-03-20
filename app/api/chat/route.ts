import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { retrieveHindsightContext } from '@/lib/memory';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { messages, conversationId } = await req.json();
    const lastMessage = messages[messages.length - 1].content;

    // 1. Retrieve Hindsight context (lessons from past mistakes)
    const lessons = await retrieveHindsightContext(lastMessage);
    const lessonPrompt = lessons.length > 0
      ? `\n\n[HINDSIGHT MEMORY - Past Lessons Learned]:\n${lessons.map((l: any) => `- ${l.lesson_learned}`).join('\n')}\n(Use these lessons to improve your response and avoid past mistakes mentioned above.)`
      : '';

    // 2. Call OpenAI with streaming (simplified for now, or use non-streaming for easier handling)
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are Hindsight AI, a self-improving intelligent assistant. 
          You learn from every interaction. If past lessons are provided, follow them strictly.${lessonPrompt}`,
        },
        ...messages,
      ],
      temperature: 0.7,
    });

    const aiContent = response.choices[0].message.content;

    // 3. Save User Message
    await supabaseAdmin.from('messages').insert({
      conversation_id: conversationId,
      role: 'user',
      content: lastMessage,
    });

    // 4. Save Assistant Message
    const { data: aiMsg, error: aiError } = await supabaseAdmin.from('messages').insert({
      conversation_id: conversationId,
      role: 'assistant',
      content: aiContent,
    }).select().single();

    if (aiError) throw aiError;

    return NextResponse.json({ 
      content: aiContent, 
      id: aiMsg.id,
      conversationId 
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
