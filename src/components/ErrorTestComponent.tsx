import * as React from 'react';

import Button from '@mui/material/Button';

const ErrorTestComponent: React.FC = () => {
  const [throwError, setThrowError] = React.useState(false);

  if (throwError) {
    throw new Error('This is a test error from ErrorTestComponent!');
  }

  return (
    <Button
      variant="contained"
      color="warning"
      onClick={() => setThrowError(true)}
      sx={{
        mt: 2,
        mb: 2,
        height: '52px',
        paddingTop: '18px',
        paddingBottom: '18px',
      }}
    >
      Click to Throw Error
    </Button>
  );
};

export default ErrorTestComponent;
