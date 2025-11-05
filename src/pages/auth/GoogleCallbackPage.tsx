import * as React from 'react';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const GoogleCallbackPage: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#fff',
        gap: 2,
      }}
    >
      <CircularProgress size={60} sx={{ color: '#1a73e8' }} />
      <Typography variant="h6" sx={{ color: '#5f6368' }}>
        Completing sign in...
      </Typography>
      <Typography variant="body2" sx={{ color: '#5f6368' }}>
        Please wait while we set up your account
      </Typography>
    </Box>
  );
};

export default GoogleCallbackPage;
