import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully hide 3D canvas if WebGL context is unavailable
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}
