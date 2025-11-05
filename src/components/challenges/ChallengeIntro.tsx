import * as React from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { PurpleStyledButton } from '../common/StyledButtons';

interface ChallengeIntroProps {
  title: string;
  description: string;
  imageUrl: string;
  points?: number;
  onStart: () => void;
  onBack: () => void;
  loading?: boolean;
  error?: string | null;
}

const ChallengeIntro: React.FC<ChallengeIntroProps> = ({
  title,
  description,
  imageUrl,
  points,
  onStart,
  onBack,
  loading = false,
  error = null,
}) => {
  return (
    <Box
      sx={{
        backgroundColor: '#F5F1F0',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Custom Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 2,
          position: 'relative',
          justifyContent: 'center',
          mt: '46px',
        }}
      >
        <IconButton
          onClick={onBack}
          aria-label="back"
          sx={{ position: 'absolute', left: 16, color: 'black' }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h6"
          component="h1"
          sx={{ fontWeight: 'bold', color: 'black' }}
        >
          {title}
        </Typography>
      </Box>

      {/* Main Content */}
      <Container
        maxWidth="xs"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          pb: 4,
        }}
      >
        <Box
          component="img"
          src={imageUrl}
          alt={title}
          sx={{
            width: 150,
            height: 'auto',
            mb: 4,
          }}
        />
        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontSize: '30px',
            lineHeight: 1.1,
            fontWeight: '800',
            color: 'black',
            mb: 1,
          }}
        >
          {title}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 8 }}>
          {description}
        </Typography>

        {points !== undefined && (
          <Typography
            variant="body2"
            sx={{
              color: '#C298FC',
              fontWeight: 'bold',
              mb: 2,
            }}
          >
            {points} poäng
          </Typography>
        )}

        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
      </Container>

      {/* Footer Button */}
      <Box sx={{ p: 2, pb: 4, backgroundColor: 'transparent' }}>
        <PurpleStyledButton
          onClick={onStart}
          variant="contained"
          fullWidth
          disabled={loading}
        >
          {loading ? 'Laddar...' : `Starta ${title}`}
        </PurpleStyledButton>
      </Box>
    </Box>
  );
};

export default ChallengeIntro;
