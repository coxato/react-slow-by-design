import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Translation } from 'react-i18next';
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
    const { message } = this.state.error;
    return (
      <Translation>
        {(t) => (
          <div className={styles.crash} role="alert">
            <h2>{t('exercise.crashed')}</h2>
            <pre>{message}</pre>
            <p>{t('exercise.crashHelp')}</p>
          </div>
        )}
      </Translation>
    );
  }
}
