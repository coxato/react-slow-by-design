import { defineChecks } from './checks';

// `npm run check 7b` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
