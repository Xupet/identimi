import * as React from 'react';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { Link as RouterLink } from 'react-router-dom';


function AboutPage() {
  return (
    <Container>
      <Typography variant="h4" component="h1" gutterBottom>
        About Identimi
      </Typography>
      <Typography variant="body1" gutterBottom>
        Identimi helps you earn points by completing tasks and redeem them for
        discounts.
      </Typography>
      <Button component={RouterLink} to="/" variant="outlined"
        sx={{ height: '52px', paddingTop: '18px', paddingBottom: '18px' }}>
        Go to Home
      </Button>
    </Container>
  );
}

export default AboutPage;
