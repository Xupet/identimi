import { GridLegacy as Grid, Typography } from '@mui/material';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';

import { usePreviousRewards } from './usePreviousRewards';

export const PreviousRewards: React.FC = () => {
  const { rewards, loading, error } = usePreviousRewards();

  if (loading) {
    return (
      <Box sx={{ my: 3, px: 2, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ my: 3, px: 2 }}>
        <Typography
          variant="h6"
          component="h2"
          gutterBottom
          sx={{ fontWeight: 'bold' }}
        >
          Tidigare belöningar
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  // Don't render anything if there are no rewards
  if (rewards.length === 0) {
    return null;
  }

  return (
    <Box sx={{ my: 3, px: 2 }}>
      <Typography
        variant="h6"
        component="h2"
        gutterBottom
        sx={{ fontWeight: 'bold' }}
      >
        Tidigare belöningar
      </Typography>
      <Grid container spacing={2}>
        {rewards.map((reward) => (
          <Grid item xs={6} key={reward.id}>
            <Card
              sx={{
                borderRadius: '16px',
                height: 190,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  height: 120,
                  borderRadius: '16px 16px 0 0',
                  overflow: 'hidden',
                  backgroundColor: '#f0f0f0', // Fallback background
                }}
              >
                <Box
                  component="img"
                  src={reward.imageUrl}
                  alt={`Belöning ${reward.title}`}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.4,
                    position: 'absolute',
                    top: 0,
                    left: 0,
                  }}
                />
                {/* Check icon overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2,
                  }}
                >
                  <Box
                    component="img"
                    src="http://localhost:3845/assets/8b4b2af78b080b3ffac26cce57bc6f08ca76754c.svg"
                    alt="Check icon"
                    sx={{ width: 48, height: 48 }}
                  />
                </Box>
              </Box>
              <CardContent
                sx={{
                  textAlign: 'left',
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  py: 1,
                }}
              >
                <Typography variant="subtitle1">{reward.title}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box
                    component="img"
                    src="/images/star_gray.png"
                    alt="Poäng"
                    sx={{ width: 12, height: 12, mr: 0.5 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {reward.cost}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
