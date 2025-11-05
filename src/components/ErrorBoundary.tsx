import * as React from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  override render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <Container sx={{ textAlign: 'center', mt: 4 }}>
          <Alert severity="error" sx={{ textAlign: 'left' }}>
            <AlertTitle>Something went wrong!</AlertTitle>
            <Typography variant="body2">
              We&apos;re sorry, an unexpected error occurred.
            </Typography>
            {this.state.error && (
              <Typography
                variant="caption"
                display="block"
                gutterBottom
                sx={{ mt: 1 }}
              >
                Details: {this.state.error.message}
              </Typography>
            )}
            {/* <details style={{ whiteSpace: 'pre-wrap', marginTop: '1em' }}>
              {this.state.error && this.state.error.toString()}
              <br />
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </details> */}
            <Button
              variant="outlined"
              color="primary"
              onClick={this.handleReload}
              sx={{
                mt: 2,
                height: '52px',
                paddingTop: '18px',
                paddingBottom: '18px',
              }}
            >
              Reload Page
            </Button>
          </Alert>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
