import { type FC } from 'react';

import { GridLegacy as Grid } from '@mui/material';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import ChallengeCard from './ChallengeCard';
import { ChallengeContentType } from './types';

interface Challenge {
  id: string;
  name: string;
  points: number;
  contentType: ChallengeContentType;
  error?: boolean;
}

interface ChallengeListProps {
  challenges: Challenge[];
  isLoading: boolean;
  error: string | null;
}

export const ChallengeList: FC<ChallengeListProps> = ({
  challenges,
  isLoading,
  error,
}) => {
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        Loading challenges...
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          p: 3,
          color: 'error.main',
        }}
      >
        {error}
      </Box>
    );
  }

  if (challenges.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        No challenges available
      </Box>
    );
  }

  return (
    <Box sx={{ my: 3, px: 2 }}>
      <Typography
        variant="h6"
        component="h2"
        gutterBottom
        sx={{ fontWeight: 'bold' }}
      >
        Samla poäng
      </Typography>
      <Grid container spacing={2}>
        {challenges.map((challenge) => (
          <Grid item xs={6} sm={6} md={4} key={challenge.id}>
            <ChallengeCard
              id={challenge.id}
              name={challenge.name}
              points={challenge.points}
              contentType={challenge.contentType}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
