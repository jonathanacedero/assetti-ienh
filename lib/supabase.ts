import { createClient } from "@supabase/supabase-js";

// A chave pública identifica o projeto. A sessão e a RLS definem o acesso.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const banco = url && chave ? createClient(url, chave) : null;
