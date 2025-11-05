import * as React from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button';
import Container from '@mui/material/Container';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { Link as RouterLink } from 'react-router-dom';

// Återanvänd StyledButton (samma som i OnboardingWelcomePage)
const StyledButton = styled(Button)<
  ButtonProps & { component?: React.ElementType; to?: string }
>(({ theme }) => ({
  backgroundColor: '#C298FC',
  color: 'black',
  height: '52px',
  padding: '18px 54px',
  borderRadius: '26px',
  width: '100%',
  textTransform: 'none',
  fontWeight: 'bold',
  fontSize: '1rem',
  position: 'relative',
  textAlign: 'center',
  boxShadow: 'none',
  '&:hover': {
    backgroundColor: '#A879E0',
    boxShadow: 'none',
  },

  '& .MuiButton-endIcon': {
    position: 'absolute',
    right: theme.spacing(1), // 8px
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'white',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '& .MuiSvgIcon-root': {
      color: 'black',
      fontSize: '1.5rem',
    },
  },
}));

const OnboardingStep2Page: React.FC = () => {
  return (
    <Container maxWidth="xs" sx={{ textAlign: 'center', py: 4, px: 2 }}>
      <Typography
        variant="h4"
        component="h1"
        sx={{ fontWeight: 'bold', mb: 2, color: '#4A0499' }}
      >
        Koppla din e-post
      </Typography>

      {/* Placeholder för bild */}
      <Box
        sx={{
          width: '100%',
          height: 200,
          backgroundColor: 'grey.300',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '16px',
          mb: 3,
        }}
      >
        <Typography variant="caption">
          Bildplaceholder (E-postkoppling)
        </Typography>
      </Box>

      <Typography variant="body1" sx={{ mb: 3 }}>
        För att vi ska kunna hjälpa dig att rensa din inkorg och hitta
        erbjudanden behöver du koppla ditt e-postkonto.
      </Typography>

      {/* Exempel på knappar för e-postleverantörer (kan implementeras senare) */}
      {/* 
      <StyledButton sx={{ mb: 2 }}>Koppla Gmail</StyledButton>
      <StyledButton sx={{ mb: 3 }}>Koppla Outlook</StyledButton> 
      */}

      <Typography variant="body2" sx={{ mb: 4, color: 'text.secondary' }}>
        Vi stödjer för närvarande Gmail och Outlook. Fler tjänster kommer snart!
      </Typography>

      <StyledButton
        component={RouterLink}
        to="/onboarding/step3" // Nästa steg i onboardingen
        variant="contained"
        endIcon={<ArrowForwardIcon />}
      >
        Fortsätt
      </StyledButton>
    </Container>
  );
};

export default OnboardingStep2Page;
