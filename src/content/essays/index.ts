import type { Dossier } from '../../types/dossier';
import essay2023 from './essay-2023-visionary-decision-making.json';
import gs22021 from './gs2-2021-constitutional-morality.json';
import essay2022 from './essay-2022-forests-economic-excellence.json';

export const ALL_DOSSIERS: Dossier[] = [
  essay2023 as Dossier,
  essay2022 as Dossier,
  gs22021 as Dossier,
].sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper));
