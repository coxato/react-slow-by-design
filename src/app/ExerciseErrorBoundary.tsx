import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './ExercisePage.module.css';

interface State {
  error: Error | null;
}

/** Keeps the shell (and the HUD switch) usable when an exercise crashes while being edited. */
export class ExerciseErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The exercise crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className={styles.crash} role="alert">
        <h2>The exercise crashed</h2>
        <pre>{this.state.error.message}</pre>
        <p>Fix the error and save: the page reloads. The console has the full stack.</p>
      </div>
    );
  }
}
