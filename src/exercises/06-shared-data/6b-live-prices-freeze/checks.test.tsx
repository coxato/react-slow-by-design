import { defineChecks } from './checks';

// `npm run check 6b` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
