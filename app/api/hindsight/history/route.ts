import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('hindsight_lessons')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Hindsight History Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
