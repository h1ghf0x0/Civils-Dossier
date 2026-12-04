import type { Dossier } from '../../types/dossier';

// Vite statically replaces import.meta.glob at build/dev time to auto-discover
// every static JSON dossier dropped into src/content/essays/.
const dossierModules = import.meta.glob('./*.json', { eager: true }) as Record<
  string,
  { default: Dossier } | Dossier
>;

export const ALL_DOSSIERS: Dossier[] = Object.values(dossierModules)
  .map((mod) => ('default' in mod ? mod.default : mod))
  .filter((item): item is Dossier => Boolean(item && item.slug && item.title))
  .sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper));
