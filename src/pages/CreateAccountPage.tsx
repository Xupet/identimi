import * as React from 'react';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { Link as RouterLink } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

// Specifik knappstil för Google/Outlook
const AuthButton = styled(Button)<ButtonProps>(({ theme }) => ({
  backgroundColor: 'white',
  color: 'black',
  height: '52px',
  padding: '17px 60px', // Adjusted for 52px height (52-18)/2
  borderRadius: '28px', // Pill shape
  width: '100%',
  textTransform: 'none',
  fontWeight: 600, // Semibold
  fontSize: '18px',
  boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
  position: 'relative', // For absolute icon positioning
  textAlign: 'center', // Ensure text itself is centered
  '&:hover': {
    backgroundColor: '#f5f5f5',
    boxShadow: '0px 4px 8px rgba(0,0,0,0.15)',
  },
  '& .MuiButton-startIcon': {
    position: 'absolute',
    left: theme.spacing(1.75), // Approx 14px from left edge
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex', // Keep for aligning icon if it's complex
    alignItems: 'center', // Keep for aligning icon
    // marginRight is no longer needed due to absolute positioning
  },
}));

const CreateAccountPage: React.FC = () => {
  const { signInWithGoogle } = useAuth();

  const handleGoogleClick = () => {
    signInWithGoogle();
  };

  const handleOutlookClick = () => {
    console.log('Fortsätt med Outlook klickad');
  };

  return (
    <Container
      maxWidth="xs"
      sx={{ textAlign: 'center', py: { xs: 2, sm: 4 }, px: 2 }}
    >
      {/* Local Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          py: 1.5,
          px: 0,
          position: 'relative',
          width: '100%',
          boxSizing: 'border-box',
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          component={RouterLink}
          to="/"
          sx={{
            textAlign: 'center',
            textTransform: 'uppercase',
            fontWeight: 900,
            textDecoration: 'none',
            color: 'black',
          }}
        >
          IDENTIMI
        </Typography>
        <IconButton
          component={RouterLink}
          to="/about"
          aria-label="profile"
          sx={{ position: 'absolute', right: 0 }}
        >
          <Avatar sx={{ width: 36, height: 36 }}>
            <img
              src="/images/nonprofil.png"
              alt="Profil"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Avatar>
        </IconButton>
      </Box>

      {/* App Icon */}
      <Box
        sx={{
          width: 100,
          height: 140,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 3,
          mx: 'auto',
          mt: '130px',
        }}
      >
        <img
          src={`/images/login.png?v=${new Date().getTime()}`}
          alt="Logga in bild"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>

      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: 800,
          fontSize: '32px',
          lineHeight: 1.1,
          fontFamily: "'Inter Display', 'Inter', sans-serif",
          color: 'black',
          mb: 1,
        }}
      >
        Skapa ett gratiskonto
      </Typography>

      <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
        Logga in med ditt Google- eller Outlook-konto och rensa upp din inkorg
        med ett klick.
      </Typography>

      <AuthButton
        startIcon={
          <img
            src="/images/google.png"
            alt="Google"
            style={{ width: 36, height: 36 }}
          />
        }
        onClick={handleGoogleClick}
        sx={{ mb: 2 }}
      >
        Fortsätt med Google
      </AuthButton>

      <AuthButton
        startIcon={
          <img
            src="/images/outlook.png"
            alt="Outlook"
            style={{ width: 36, height: 36 }}
          />
        }
        onClick={handleOutlookClick}
        sx={{ mb: 4 }}
      >
        Fortsätt med Outlook
      </AuthButton>

      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          fontSize: '12px',
          lineHeight: 1.4,
          mt: 4,
        }}
      >
        Genom att fortsätta godkänner du våra{' '}
        <Typography
          component="span"
          sx={{ textDecoration: 'underline', cursor: 'pointer' }}
        >
          Användarvillkor
        </Typography>{' '}
        och{' '}
        <Typography
          component="span"
          sx={{ textDecoration: 'underline', cursor: 'pointer' }}
        >
          Integritetspolicy
        </Typography>
        .
      </Typography>
    </Container>
  );
};

export default CreateAccountPage;
