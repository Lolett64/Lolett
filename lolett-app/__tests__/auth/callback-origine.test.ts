// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const exchangeCodeForSession = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession } }),
}));

import { GET } from '@/app/auth/callback/route';

// Dans le conteneur, Next voit l'adresse d'écoute et non l'adresse publique.
const INTERNE = 'https://0.0.0.0:3000/auth/callback';
const cible = async (url: string) => (await GET(new Request(url))).headers.get('location');

describe('GET /auth/callback derrière un proxy', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_BASE_URL', 'https://lolettshop.com');
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });
  afterEach(() => vi.unstubAllEnvs());

  it('connexion réussie : ramène sur la boutique', async () => {
    expect(await cible(`${INTERNE}?code=x`)).toBe('https://lolettshop.com/compte');
    expect(await cible(`${INTERNE}?code=x&next=/panier`)).toBe('https://lolettshop.com/panier');
  });

  it('échec : ramène sur la page de connexion de la boutique', async () => {
    exchangeCodeForSession.mockResolvedValue({ error: { message: 'expiré' } });
    expect(await cible(`${INTERNE}?code=x`)).toBe('https://lolettshop.com/connexion?error=auth');
    expect(await cible(INTERNE)).toBe('https://lolettshop.com/connexion?error=auth');
  });

  it('ne sort jamais du site', async () => {
    expect(await cible(`${INTERNE}?code=x&next=//evil.com`)).toBe('https://lolettshop.com/compte');
  });

  it("sans adresse configurée : garde l'origine de la requête", async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_URL', '');
    expect(await cible('http://localhost:3000/auth/callback')).toBe('http://localhost:3000/connexion?error=auth');
  });
});
