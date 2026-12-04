import type { Dossier } from '../../types/dossier';
import essay2023Decision from './essay-2023-visionary-decision-making.json';
import essay2023Wander from './essay-2023-not-all-who-wander-are-lost.json';
import gs22023Presiding from './gs2-2023-presiding-officers-state-legislatures.json';
import gs32023Wetlands from './gs3-2023-national-wetland-conservation-ramsar.json';
import gs42023GuruNanak from './gs4-2023-teachings-of-guru-nanak.json';
import essay2022Forests from './essay-2022-forests-economic-excellence.json';
import essay2022Ship from './essay-2022-ship-in-harbor.json';
import gs12022Secularism from './gs1-2022-indian-secularism-tolerance-pluralism.json';
import gs22021Constitutional from './gs2-2021-constitutional-morality.json';
import essay2021SelfDiscovery from './essay-2021-self-discovery-technologically-outsourced.json';

export const ALL_DOSSIERS: Dossier[] = [
  essay2023Decision as Dossier,
  essay2023Wander as Dossier,
  gs22023Presiding as Dossier,
  gs32023Wetlands as Dossier,
  gs42023GuruNanak as Dossier,
  essay2022Forests as Dossier,
  essay2022Ship as Dossier,
  gs12022Secularism as Dossier,
  gs22021Constitutional as Dossier,
  essay2021SelfDiscovery as Dossier,
].sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper));
