import * as React from 'react';
import { useState, useEffect, useRef, useMemo } from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import type { ChallengeData } from '../../api/challenges/types';
import { getUserBalance } from '../../api/shop';
import { constructImageUrl } from '../../utils/imageUrlUtils';

const AnswerButton = styled(Button)(() => ({
  backgroundColor: 'white',
  color: 'black',
  borderRadius: '28px',
  height: '52px',
  padding: '18px 24px',
  width: '100%',
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '1rem',
  justifyContent: 'flex-start',
  boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
  '&:hover': {
    backgroundColor: '#f5f5f5',
    boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.08)',
  },
  '&.correct': {
    backgroundColor: '#6BCB77',
    color: 'white',
    '&:hover': { backgroundColor: '#57A863' },
  },
  '&.incorrect': {
    backgroundColor: '#FF6B6B',
    color: 'white',
    '&:hover': { backgroundColor: '#D9534F' },
  },
}));

interface ImageQuestionGameProps {
  challengeId: string;
  quizData: ChallengeData;
  onComplete: (points: number) => void;
  onBack: () => void;
}

const ImageQuestionGame: React.FC<ImageQuestionGameProps> = ({
  challengeId,
  quizData,
  onComplete,
  onBack,
}) => {
  const [countdown, setCountdown] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [quizInteractionComplete, setQuizInteractionComplete] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Extract image quiz data from ChallengeData - it's in the third game (mgdata[2])
  const imageQuizData = quizData.mgdata[2]?.arr[0] as {
    imuri: string;
    q: string; // question
    a: string; // correct answer
    w1: string; // wrong answer 1
    w2: string; // wrong answer 2
    w3: string; // wrong answer 3
    t: number; // time limit
  };

  // Construct the full image URL
  const appId = import.meta.env.VITE_APP_ID;
  const imageUrl = imageQuizData?.imuri
    ? constructImageUrl(imageQuizData.imuri, quizData.s3folderBase, appId)
    : '/images/image_q.png';

  // Debug logging
  console.log('ImageQuestionGame Debug:', {
    imuri: imageQuizData?.imuri,
    s3folderBase: quizData.s3folderBase,
    appId,
    constructedImageUrl: imageUrl,
  });

  // Create options array from the API data
  const options = useMemo(() => {
    return imageQuizData
      ? [
          imageQuizData.a, // correct answer
          imageQuizData.w1, // wrong answer 1
          imageQuizData.w2, // wrong answer 2
          imageQuizData.w3, // wrong answer 3
        ].sort(() => Math.random() - 0.5)
      : [];
  }, [imageQuizData]);

  const correctAnswer = imageQuizData?.a || '';
  const question = imageQuizData?.q || '';

  useEffect(() => {
    if (isAnswered || quizInteractionComplete) return;
    timerRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          if (timerRef.current !== null) window.clearInterval(timerRef.current);
          setIsAnswered(true);
          setTimeUp(true);
          setQuizInteractionComplete(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [isAnswered, quizInteractionComplete]);

  useEffect(() => {
    if (showCorrectAnswer && selectedAnswer) {
      setQuizInteractionComplete(true);
    }
  }, [showCorrectAnswer, selectedAnswer]);

  useEffect(() => {
    if (quizInteractionComplete) {
      // Determine score: Image Quiz behaves like quiz → 10 for correct, else 0
      const points = selectedAnswer === correctAnswer ? 10 : 0;
      const replayData =
        timeUp && !selectedAnswer
          ? 'T'
          : selectedAnswer === correctAnswer
            ? 'C'
            : `W${Math.max(
                options.findIndex((opt) => opt === selectedAnswer),
                0,
              )}`;

      // TODO: Consider updating balance like QuestionGame after update
      import('../../api/challenges')
        .then(async ({ updateChallenge }) => {
          const resp = await updateChallenge(
            [challengeId],
            [points],
            [0],
            [replayData],
          );
          if (resp?.ecode) {
            console.warn('Challenge update error:', resp);
          }
          try {
            await getUserBalance();
          } catch (e) {
            void e;
          }
          // Diagnostics: fetch latest list to inspect status/coins for this cid
          try {
            const { getChallengesList } = await import(
              '../../api/challenges/endpoints'
            );
            const list = await getChallengesList();
            const cids = list.cids?.split(',') || [];
            const scs = list.scs?.split(',') || [];
            const coins = list.coins?.split(',') || [];
            const idx = cids.findIndex((cid) => cid === challengeId);
            console.log('🧾 [POST-UPDATE LIST]', {
              cid: challengeId,
              idx,
              scs: idx >= 0 ? scs[idx] : undefined,
              coins: idx >= 0 ? coins[idx] : undefined,
            });
          } catch (e) {
            void e;
          }
        })
        .catch(() => undefined)
        .finally(() => {
          const navigationTimer = setTimeout(() => {
            onComplete(points);
          }, 1000);
          return () => clearTimeout(navigationTimer);
        });
    }
  }, [
    quizInteractionComplete,
    onComplete,
    selectedAnswer,
    correctAnswer,
    options,
    challengeId,
    timeUp,
  ]);

  const getFeedback = () => {
    if (!isAnswered) return null;
    if (timeUp) return { text: 'Tiden är slut!', color: '#FF6B6B' };
    if (selectedAnswer === correctAnswer)
      return { text: 'Rätt svar!', color: '#6BCB77' };
    return { text: 'Fel svar!', color: '#FF6B6B' };
  };

  const feedback = getFeedback();

  const handleAnswerClick = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    setShowCorrectAnswer(true);
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
  };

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
          Image Quiz Challenge
        </Typography>
        <Typography
          variant="h6"
          sx={{
            position: 'absolute',
            right: 24,
            color: 'black',
            fontWeight: 400,
          }}
        >
          {countdown}
        </Typography>
      </Box>

      <Container maxWidth="xs" sx={{ textAlign: 'center', flexGrow: 1 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Quiz image"
          sx={{
            width: '100%',
            height: 'auto',
            borderRadius: '12px',
            mb: 3,
            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
          }}
        />

        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 'bold', color: 'black', mb: 4 }}
        >
          {question}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {options.map((option, index) => {
            const isCorrect = option === correctAnswer;
            const isSelected = option === selectedAnswer;

            let className = '';
            let feedbackText = '';

            if (isAnswered) {
              if (timeUp) {
                if (isCorrect) className = 'correct';
              } else {
                if (isSelected) {
                  className = isCorrect ? 'correct' : 'incorrect';
                  feedbackText = isCorrect ? 'Rätt' : 'Fel';
                } else if (isCorrect && showCorrectAnswer) {
                  className = 'correct';
                  feedbackText = 'Rätt svar';
                }
              }
            }

            return (
              <AnswerButton
                key={index}
                onClick={() => handleAnswerClick(option)}
                disabled={isAnswered}
                className={className}
              >
                {option}
                {feedbackText && (
                  <Typography
                    component="span"
                    sx={{ ml: 'auto', fontWeight: 'bold' }}
                  >
                    {feedbackText}
                  </Typography>
                )}
              </AnswerButton>
            );
          })}
        </Box>

        {feedback && (
          <Typography
            sx={{ mt: 3, color: feedback.color, textAlign: 'center' }}
          >
            {feedback.text}
          </Typography>
        )}
      </Container>
    </Box>
  );
};

export default ImageQuestionGame;
