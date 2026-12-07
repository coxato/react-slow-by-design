import { defineChecks } from './checks';

// `npm run check 1a` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
