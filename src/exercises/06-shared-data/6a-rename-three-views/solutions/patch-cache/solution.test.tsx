import { defineChecks } from '../../checks';

// Run by `npm run verify:problems` and CI: this solution must pass every check.
defineChecks(() => import('./index'));
