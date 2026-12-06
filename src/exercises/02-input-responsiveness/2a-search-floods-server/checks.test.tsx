import { defineChecks } from './checks';

// `pnpm check 2a` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
