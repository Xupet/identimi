import * as React from 'react';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { PurpleStyledButton, CircularArrowIcon } from '../common/StyledButtons';

interface ChallengeCompleteProps {
  title: string;
  headerTitle: string;
  points: number;
  onContinue: () => void;
}

const ChallengeComplete: React.FC<ChallengeCompleteProps> = ({
  title,
  headerTitle,
  points,
  onContinue,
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
        <Typography
          variant="h6"
          component="h1"
          sx={{ fontWeight: 'bold', color: 'black' }}
        >
          {headerTitle}
        </Typography>
      </Box>

      <Container
        maxWidth="xs"
        sx={{
          textAlign: 'center',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pb: 4,
        }}
      >
        <Box
          sx={{
            mt: '120px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box
            component="img"
            src="/images/quiz_check.png"
            alt="Challenge complete checkmark"
            sx={{ width: 120, height: 120, mb: 3 }}
          />

          <Typography
            variant="h1"
            component="h1"
            sx={{ fontWeight: 800, color: 'black', mb: 1, fontSize: '32px' }}
          >
            {title}
          </Typography>

          <Typography variant="body1" sx={{ color: 'black', mb: 4 }}>
            Grattis, du har nu fått{' '}
            <Typography
              component="span"
              sx={{ fontWeight: 'bold', color: '#C298FC' }}
            >
              {points}
            </Typography>{' '}
            nya poäng!
          </Typography>
        </Box>

        <Box sx={{ width: '100%', mt: 'auto', pt: 2 }}>
          <PurpleStyledButton
            fullWidth
            onClick={onContinue}
            endIcon={<CircularArrowIcon />}
          >
            Vidare
          </PurpleStyledButton>
        </Box>
      </Container>
    </Box>
  );
};

export default ChallengeComplete;
