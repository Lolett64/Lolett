import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin: origineInterne } = new URL(request.url);
  // Dans le conteneur, l'origine de la requête est l'adresse d'écoute (https://0.0.0.0:3000) :
  // la cliente finirait sur une page morte après sa connexion. L'adresse publique fait foi.
  const site = process.env.NEXT_PUBLIC_BASE_URL;
  const origin = site ? new URL(site).origin : origineInterne;
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next') ?? '/compte';
  // Sécurité: n'accepte que les chemins internes. Rejette '//evil.com' qui
  // serait sinon interprété comme protocole-relatif et redirigerait vers
  // un site externe (phishing post-login).
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/compte';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/connexion?error=auth`);
}
