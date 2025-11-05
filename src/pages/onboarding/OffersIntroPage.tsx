import * as React from 'react';
import { useState, useEffect } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useNavigate } from 'react-router-dom';

import { PurpleStyledButton } from '../../components/common/StyledButtons';

const OffersIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [unsubscribedCount, setUnsubscribedCount] = useState(0);

  useEffect(() => {
    // Load unsubscribed count from localStorage
    const storedCount = localStorage.getItem('identimi_unsubscribed_count');
    if (storedCount) {
      try {
        const count = parseInt(storedCount, 10);
        if (!isNaN(count)) {
          setUnsubscribedCount(count);
        }
      } catch (error) {
        console.error('Failed to parse unsubscribed count:', error);
      }
    }
  }, []);

  const handleCompleteOnboarding = () => {
    navigate('/');
  };

  return (
    <Container
      maxWidth="xs"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxSizing: 'border-box',
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 4,
            mx: 'auto',
          }}
        >
          <img
            src="/images/talk_percent3.png"
            alt="Pratbubbla med procenttecken"
            style={{ height: '160px', width: 'auto' }}
          />
        </Box>

        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontSize: '30px',
            lineHeight: 1.1,
            fontWeight: '800',
            mb: 4,
            color: 'black',
            textAlign: 'center',
          }}
        >
          Säg adjö till{' '}
          <Box
            component="span"
            sx={{ color: '#C298FC', fontWeight: 'inherit' }}
          >
            {unsubscribedCount}
          </Box>{' '}
          onödiga e-postlistor.
          <br />
          <br />
          Din inkorg är nu ren och organiserad!
        </Typography>
      </Box>

      <PurpleStyledButton
        onClick={handleCompleteOnboarding}
        variant="contained"
        endIcon={<ArrowForwardIcon />}
        sx={{ mb: '80px', mx: 2, width: 'calc(100% - 32px)' }}
      >
        Klar!
      </PurpleStyledButton>
    </Container>
  );
};

export default OffersIntroPage;
