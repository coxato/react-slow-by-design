import { defineChecks } from './checks';

// `pnpm check {{ID}}` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
