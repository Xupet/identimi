import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const primaryPurple = '#C298FC';

interface UserPointsProps {
  points: number;
  isLoading: boolean;
  error: string | null;
}

export const UserPoints: React.FC<UserPointsProps> = ({
  points,
  isLoading,
  error,
}) => {
  return (
    <Box
      sx={{
        my: 3,
        mx: 2,
        p: 2,
        borderRadius: '16px',
        boxShadow: 1,
        bgcolor: 'background.paper',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
        Dina poäng
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Box
          component="img"
          src="/images/star.png"
          alt="Poäng"
          sx={{ width: 20, height: 20, mr: 0.5 }}
        />
        {isLoading ? (
          <CircularProgress size={20} />
        ) : error ? (
          <Typography variant="h6" sx={{ color: 'error.main' }}>
            -
          </Typography>
        ) : (
          <Typography
            variant="h6"
            sx={{ fontWeight: 'bold', color: primaryPurple }}
          >
            {points}
          </Typography>
        )}
      </Box>
    </Box>
  );
};
