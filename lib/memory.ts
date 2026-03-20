import { generateEmbedding, openai } from './openai';
import { supabaseAdmin } from './supabase';

/**
 * Retrieves relevant hindsight lessons based on the user's current query.
 */
export async function retrieveHindsightContext(query: string, limit = 3) {
  const embedding = await generateEmbedding(query);

  const { data, error } = await supabaseAdmin.rpc('match_hindsight_lessons', {
    query_embedding: embedding,
    match_threshold: 0.5,
    match_count: limit,
  });

  if (error) {
    console.error('Error fetching hindsight lessons:', error);
    return [];
  }

  return data || [];
}

/**
 * Analyzes a mistake and saves a "Hindsight Lesson".
 */
export async function createHindsightLesson(
  messageId: string,
  problem: string,
  correction: string
) {
  // 1. Generate a structured 'Lesson Learned' using LLM
  const prompt = `
    Analyze the following mistake and user correction to derive a permanent 'Lesson Learned' for an AI agent.
    
    Mistake (What went wrong): "${problem}"
    Correction (What was better): "${correction}"
    
    Format your response as a concise rule or guideline the AI should follow in the future to avoid this specific error.
    Example: "When discussing X, prioritize Y over Z because of A."
    Lesson:
  `;

  const lessonText = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
  }).then(res => res.choices[0].message.content || '');

  // 2. Generate embedding for the lesson
  const embedding = await generateEmbedding(lessonText);

  // 3. Save to database
  const { error } = await supabaseAdmin.from('hindsight_lessons').insert({
    source_message_id: messageId,
    problem,
    correction,
    lesson_learned: lessonText,
    embedding,
  });

  if (error) throw error;

  return lessonText;
}
