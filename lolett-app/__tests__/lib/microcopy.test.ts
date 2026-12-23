import { describe, expect, it } from 'vitest';
import { getMicrocopy } from '@/lib/microcopy';

describe('getMicrocopy', () => {
  it('rend toujours la même phrase pour un même produit : le serveur et le navigateur doivent afficher le même texte', () => {
    const phrases = Array.from({ length: 30 }, () => getMicrocopy('general', 'pull-collen'));
    expect(new Set(phrases).size).toBe(1);
  });
  it('varie d\'un produit à l\'autre', () => {
    const phrases = Array.from({ length: 40 }, (_, i) => getMicrocopy('general', `produit-${i}`));
    expect(new Set(phrases).size).toBeGreaterThan(2);
    expect(phrases.every(Boolean)).toBe(true);
  });
});
