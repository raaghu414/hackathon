import { NextResponse } from 'next/server';
import { createHindsightLesson } from '@/lib/memory';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { messageId, feedbackScore, feedbackText, originalQuery } = await req.json();

    // 1. Update the message with feedback
    const { error: updateError } = await supabaseAdmin
      .from('messages')
      .update({ feedback_score: feedbackScore, feedback_text: feedbackText })
      .eq('id', messageId);

    if (updateError) throw updateError;

    // 2. If it's a negative feedback (mistake), trigger learning
    let lesson = null;
    if (feedbackScore < 0 && feedbackText) {
      lesson = await createHindsightLesson(messageId, originalQuery, feedbackText);
    }

    return NextResponse.json({ success: true, lesson });
  } catch (error: any) {
    console.error('Hindsight API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
