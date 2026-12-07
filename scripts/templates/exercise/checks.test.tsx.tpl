import { defineChecks } from './checks';

// `npm run check {{ID}}` runs this file against your code in ./problem.
defineChecks(() => import('./problem'));
