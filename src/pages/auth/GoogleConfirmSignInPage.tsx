import * as React from 'react';

import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import { useNavigate } from 'react-router-dom';

const GoogleConfirmSignInPage: React.FC = () => {
  const navigate = useNavigate();
  const userEmail = 'antonw@gmail.com'; // Placeholder email
  const userAvatarUrl = '/images/profil.png'; // Uppdaterad till profil.png

  const handleContinue = () => {
    navigate('/onboarding/scan-inbox');
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: '#fff',
      }}
    >
      {/* Top color bar */}
      <Box sx={{ height: '45px', backgroundColor: '#F5F1F0', width: '100%' }} />
      {/* Google Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <img
          src="/images/google.png"
          alt="Google"
          style={{ width: 20, height: 20, marginRight: '8px' }}
        />
        <Typography variant="body1" sx={{ color: '#5f6368' }}>
          Logga in med Google
        </Typography>
      </Box>

      <Container maxWidth="xs" sx={{ flexGrow: 1, py: 4, textAlign: 'left' }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ mb: 2, fontWeight: 'normal' }}
        >
          Logga in på Identimi
        </Typography>

        <Chip
          avatar={<Avatar alt="User Avatar" src={userAvatarUrl} />}
          label={userEmail}
          variant="outlined"
          onDelete={() => {}} // Dummy för delete ikon funktionalitet
          deleteIcon={<ArrowDropDownIcon />}
          sx={{ mb: 3, fontSize: '0.9rem', padding: '8px 4px' }}
        />

        <Typography
          variant="caption"
          display="block"
          sx={{
            mb: 4,
            color: '#5f6368',
            fontSize: '0.8rem',
            textAlign: 'left',
          }}
        >
          Google delar ditt namn, din e-postadress, språkinställning och
          profilbild med Visual Electric när du fortsätter. Läs{' '}
          <Link href="#" sx={{ textDecoration: 'none', color: '#1a73e8' }}>
            integritetspolicyn
          </Link>{' '}
          och{' '}
          <Link href="#" sx={{ textDecoration: 'none', color: '#1a73e8' }}>
            användarvillkoren
          </Link>{' '}
          för Visual Electric. Du kan hantera Logga in med Google i ditt{' '}
          <Link href="#" sx={{ textDecoration: 'none', color: '#1a73e8' }}>
            Google-konto
          </Link>
          .
        </Typography>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <Button
            variant="outlined"
            onClick={handleCancel}
            sx={{
              flexGrow: 1,
              mr: 1,
              borderColor: '#dadce0',
              color: '#1a73e8',
              textTransform: 'none',
              borderRadius: '28px', // Pill shape
              height: '52px',
              paddingTop: '18px',
              paddingBottom: '18px',
              '&:hover': {
                borderColor: '#c6c9cc',
                backgroundColor: 'rgba(26, 115, 232, 0.04)',
              },
            }}
          >
            Avbryt
          </Button>
          <Button
            variant="contained"
            onClick={handleContinue}
            sx={{
              flexGrow: 1,
              ml: 1,
              backgroundColor: '#1a73e8',
              color: 'white',
              textTransform: 'none',
              borderRadius: '28px', // Pill shape
              height: '52px',
              paddingTop: '18px',
              paddingBottom: '18px',
              '&:hover': {
                backgroundColor: '#1765c2',
              },
            }}
          >
            Fortsätt
          </Button>
        </Box>
      </Container>

      {/* Google Footer */}
      <Box
        sx={{
          p: 2,
          borderTop: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        <Typography variant="caption" sx={{ color: '#5f6368' }}>
          Svenska ▼
        </Typography>
        <Box>
          <Link
            href="#"
            sx={{
              textDecoration: 'none',
              color: '#5f6368',
              mr: 2,
              fontSize: '0.75rem',
            }}
          >
            Hjälp
          </Link>
          <Link
            href="#"
            sx={{
              textDecoration: 'none',
              color: '#5f6368',
              mr: 2,
              fontSize: '0.75rem',
            }}
          >
            Integritet
          </Link>
          <Link
            href="#"
            sx={{
              textDecoration: 'none',
              color: '#5f6368',
              fontSize: '0.75rem',
            }}
          >
            Villkor
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default GoogleConfirmSignInPage;
