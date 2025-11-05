import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';

import { useNavigate } from 'react-router-dom';

import { ChallengeContentType } from './types';

// Map content types to their respective images and routes
const CHALLENGE_TYPE_CONFIG = {
  [ChallengeContentType.VIDEO]: {
    imageUrl: '/images/video.png',
    route: '/video-challenge',
    altText: 'Video Challenge',
  },
  [ChallengeContentType.QUIZ]: {
    imageUrl: '/images/quiz.png',
    route: '/quiz-challenge',
    altText: 'Quiz Challenge',
  },
  [ChallengeContentType.IMAGE_QUIZ]: {
    imageUrl: '/images/image_q.png',
    route: '/image-quiz-challenge',
    altText: 'Image Quiz Challenge',
  },
  [ChallengeContentType.POLL]: {
    imageUrl: '/images/poll.png',
    route: '/poll-challenge',
    altText: 'Poll Challenge',
  },
  [ChallengeContentType.INFO_TEXT]: {
    imageUrl: '/images/info.png',
    route: '/info-challenge',
    altText: 'Info Challenge',
  },
};

interface ChallengeCardProps {
  id: string;
  contentType: ChallengeContentType;
  name: string;
  points?: number;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({
  id,
  contentType,
  name,
  points,
}) => {
  const navigate = useNavigate();
  const config = CHALLENGE_TYPE_CONFIG[contentType];

  const handleClick = () => {
    navigate(config.route, {
      state: { challengeId: id },
    });
  };

  return (
    <Card
      onClick={handleClick}
      sx={{
        cursor: 'pointer',
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <CardMedia
        component="img"
        height="120"
        image={config.imageUrl}
        alt={config.altText}
        sx={{ flexShrink: 0 }}
      />
      <CardContent>
        <Typography
          gutterBottom
          variant="h6"
          component="div"
          sx={{
            fontWeight: 'bold',
            fontSize: '1rem',
            lineHeight: 1.2,
            mb: 1,
          }}
        >
          {name}
        </Typography>
        {points !== undefined && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Box
              component="img"
              src="/images/star.png"
              alt="Points"
              sx={{ width: 20, height: 20 }}
            />
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 500 }}
            >
              {points} poäng
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ChallengeCard;
