import { supabase } from './supabase';
import { Message, Conversation } from './types';

export async function getConversations(): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function saveMessage(msg: Partial<Message>) {
  const { data, error } = await supabase
    .from('messages')
    .insert(msg)
    .select()
    .single();

  if (error) throw error;
  
  // Update conversation timestamp
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', msg.conversation_id);

  return data;
}

export async function createConversation(title: string): Promise<Conversation> {
  const { data, error } = await supabase
    .from('conversations')
    .insert({ title })
    .select()
    .single();

  if (error) throw error;
  return data;
}
