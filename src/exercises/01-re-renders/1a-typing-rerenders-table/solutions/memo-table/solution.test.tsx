import { defineChecks } from '../../checks';

// Run by `pnpm verify:problems` and CI: this solution must pass every check.
defineChecks(() => import('./index'));
