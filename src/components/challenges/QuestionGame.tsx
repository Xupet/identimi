import * as React from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { updateChallenge } from '../../api/challenges';
import { getChallengesList } from '../../api/challenges/endpoints';
import { getUserBalance } from '../../api/shop';
import { constructImageUrl, ensureImageAuth } from '../../utils/imageUrlUtils';

// Delay constants (in milliseconds)
const POLL_TRANSITION_DELAY_MS = 500; // Quick transition for poll questions
const QUIZ_FEEDBACK_DELAY_MS = 2000; // Longer delay to show feedback for quiz questions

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

interface QuizGameData {
  question: string;
  options: string[];
  correctAnswer?: number; // Optional for poll questions
  isPoll: boolean;
  feedback?: {
    correct: string;
    incorrect: string;
    timeOut: string;
  };
}

// Regular quiz question
interface RawQuizQuestion {
  q: string; // question
  a: string; // correct answer
  w1?: string; // wrong answer 1
  w2?: string; // wrong answer 2
  w3?: string; // wrong answer 3
  w4?: string; // wrong answer 4
  imuri?: string; // optional image uri for image-quiz
  fb?: {
    // feedback
    correct?: string;
    incorrect?: string;
    timeout?: string;
  };
}

// Poll/survey question
interface RawPollQuestion {
  sc: number; // survey code
  q: string; // question
  a1: string; // answer option 1
  a2: string; // answer option 2
  a3?: string; // answer option 3
  a4?: string; // answer option 4
  a5?: string; // answer option 5
}

interface RawQuizGame {
  arr: (RawQuizQuestion | RawPollQuestion)[];
}

interface RawQuizData {
  mgdata: RawQuizGame[];
}

interface QuestionGameProps {
  challengeId: string;
  //eslint-disable-next-line @typescript-eslint/no-explicit-any
  quizData: any;
  isPoll: boolean;
  onComplete: (points: number) => void;
  onBack: () => void;
}

const QuestionGame: React.FC<QuestionGameProps> = ({
  challengeId,
  quizData,
  isPoll,
  onComplete,
  onBack,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [countdown, setCountdown] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [, setQuizInteractionComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replayDataHistory, setReplayDataHistory] = useState<string[]>([]); // Track replay data for all questions
  const replayDataHistoryRef = useRef<string[]>([]); // Ref to always have current replay data

  const timerRef = useRef<number | null>(null);

  // Parse quiz game data first
  const quizGames = React.useMemo(() => {
    if (!quizData) {
      console.error('No quiz data available');
      return [];
    }

    const typedQuizData = quizData as RawQuizData;
    if (!Array.isArray(typedQuizData.mgdata)) {
      console.error('Quiz data mgdata is not an array:', typedQuizData.mgdata);
      return [];
    }

    try {
      const appId = import.meta.env.VITE_APP_ID;
      const s3folderBase: string | undefined = (
        quizData as { s3folderBase?: string }
      )?.s3folderBase;

      return typedQuizData.mgdata.map((gameData: RawQuizGame) => {
        if (
          !gameData ||
          !gameData.arr ||
          !Array.isArray(gameData.arr) ||
          gameData.arr.length === 0
        ) {
          console.error('Invalid game data structure:', gameData);
          throw new Error('Invalid game data structure');
        }

        const game = gameData.arr[0]; // Get the first game from the array

        if (!game || !game.q) {
          console.error('Missing question field:', game);
          throw new Error('Missing question field');
        }

        // Check if it's a poll question
        if ('sc' in game && 'a1' in game) {
          const pollGame = game as RawPollQuestion;
          const options = [
            pollGame.a1,
            pollGame.a2,
            pollGame.a3,
            pollGame.a4,
            pollGame.a5,
          ].filter((answer): answer is string => Boolean(answer));

          return {
            question: pollGame.q,
            options,
            isPoll: true,
          };
        }

        // Regular quiz or image-quiz question
        const quizGame = game as RawQuizQuestion;
        if (!quizGame.a) {
          console.error('Missing answer field in quiz question:', game);
          throw new Error('Missing answer field in quiz question');
        }

        // Collect all answers and shuffle them
        const options = [
          quizGame.a, // Correct answer
          quizGame.w1,
          quizGame.w2,
          quizGame.w3,
          quizGame.w4,
        ].filter((answer): answer is string => Boolean(answer));

        // Shuffle the options
        const shuffledOptions = [...options].sort(() => Math.random() - 0.5);

        // Find the index of the correct answer in the shuffled array
        const correctAnswerIndex = shuffledOptions.indexOf(quizGame.a);

        // Build image URL if imuri exists and we have required params
        const imageUrl =
          quizGame.imuri && s3folderBase && appId
            ? constructImageUrl(quizGame.imuri, s3folderBase, appId)
            : undefined;

        return {
          question: quizGame.q,
          options: shuffledOptions,
          correctAnswer: correctAnswerIndex,
          isPoll: false,
          imageUrl,
          feedback: {
            correct: quizGame.fb?.correct || 'Rätt svar!',
            incorrect: quizGame.fb?.incorrect || 'Fel svar!',
            timeOut: quizGame.fb?.timeout || 'Tiden har gått ut!',
          },
        };
      });
    } catch (err) {
      console.error('Error parsing quiz data:', err);
      return [];
    }
  }, [quizData]);

  const currentQuiz: QuizGameData | undefined = quizGames[currentQuestionIndex];

  const startTimer = useCallback(() => {
    // Get the current quiz for this question index
    const currentQuizForTimer = quizGames[currentQuestionIndex];

    // Don't start timer for poll questions
    if (currentQuizForTimer?.isPoll) {
      return;
    }

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }

    timerRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
          }
          setTimeUp(true);
          setIsAnswered(true);
          setShowCorrectAnswer(true);

          // Handle timeout - add 'T' to replay data for timed out questions
          const currentQuizForTimeout = quizGames[currentQuestionIndex];
          if (!currentQuizForTimeout?.isPoll) {
            const newHistory = [...replayDataHistoryRef.current, 'T'];
            replayDataHistoryRef.current = newHistory;
            setReplayDataHistory(newHistory);
            console.log('⏰ [TIMEOUT] Question timed out');
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [quizGames, currentQuestionIndex]);

  const resetQuestionState = useCallback(() => {
    // Get the current quiz for this question index
    const currentQuizForReset = quizGames[currentQuestionIndex];
    if (!currentQuizForReset?.isPoll) {
      setCountdown(10);
    }
    setSelectedAnswer(null);
    setIsAnswered(false);
    setTimeUp(false);
    setShowCorrectAnswer(false);
    startTimer();
  }, [startTimer, quizGames, currentQuestionIndex]);

  const handleQuizComplete = useCallback(async () => {
    try {
      // Calculate score according to BE spec using cgames and replay data
      // Quiz/ImageQuiz: 10 points if 'C', 0 otherwise. Poll: always 5 points.
      const gameTypes = (quizData?.cgames || '')
        .split(',')
        .map((tStr: string) => parseInt(tStr, 10));

      const replayTokens = replayDataHistoryRef.current;
      let totalScore = 0;

      replayTokens.forEach((replayToken, index) => {
        const typeAtIndex = Number.isFinite(gameTypes[index])
          ? gameTypes[index]
          : undefined;

        // If type is unknown, fall back to the current quiz's isPoll flag
        const treatedAsPoll =
          typeAtIndex === 16 || quizGames[index]?.isPoll === true;

        if (treatedAsPoll) {
          totalScore += 5; // Polls give 5 points
          return;
        }

        // 0 = Quiz, 1 = Image Quiz → 10 points for 'C'
        if (
          typeAtIndex === 0 ||
          typeAtIndex === 1 ||
          typeAtIndex === undefined
        ) {
          if (replayToken === 'C') {
            totalScore += 10;
          }
        }
      });
      const score = totalScore;

      // Prepare replay data according to API specification
      // Use the collected replay data from all questions (use ref for most current data)
      const currentReplayData = replayTokens;

      console.log('🎯 [SCORE CALCULATION]', {
        score,
        isPoll,
        replayDataLength: currentReplayData.length,
      });
      const replayData = currentReplayData.join('m'); // Join with 'm' as per API spec

      console.log('📊 [REPLAY DATA] Final:', {
        replayData,
        totalQuestions: quizGames.length,
        actualLength: currentReplayData.length,
      });

      console.log('💾 [API UPDATE] Sending:', {
        challengeId,
        score,
        replayData,
      });

      await updateChallenge(
        [challengeId],
        [score], // cstrs: total points earned in challenge
        [0], // score parameter set to 0 (reserved for minigames)
        [replayData],
      );

      console.log('✅ [API UPDATE] Success');

      // Refresh user balance to reflect the earned points
      try {
        const balanceResponse = await getUserBalance();
        console.log('💰 [BALANCE CHECK] After challenge completion:', {
          stars: balanceResponse.stars,
          parsedPoints: parseInt(balanceResponse.stars, 10),
        });
      } catch (balanceErr) {
        console.warn(
          '⚠️ [BALANCE FLOW] Failed to refresh balance (non-critical):',
          balanceErr,
        );
      }

      // Diagnostics: fetch latest list to inspect status/coins for this cid
      try {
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
      } catch (postListErr) {
        console.warn(
          '⚠️ [POST-UPDATE LIST] Failed to fetch list:',
          postListErr,
        );
      }

      // Call the completion callback with the score
      onComplete(score);
    } catch (err) {
      console.error('❌ [CHALLENGE FLOW] Failed to update challenge:', err);
      setError('Failed to save quiz results. Please try again.');
    }
  }, [quizData?.mpoints, isPoll, replayDataHistory, quizGames.length]);

  const handleAnswerClick = useCallback(
    async (index: number) => {
      if (isAnswered || timeUp) return;

      // Answer clicked - no logging needed

      setSelectedAnswer(index);
      setIsAnswered(true);

      // Generate replay data for this question
      let questionReplayData: string;
      if (currentQuiz?.isPoll) {
        // For poll questions: Ai&Aj.. (i,j are answer indices)
        questionReplayData = `A${index}`;
      } else {
        // For quiz questions: C = correct answer, T = timed out, Wi = wrong answer (i is wrong answer index)
        if (index === currentQuiz?.correctAnswer) {
          questionReplayData = 'C'; // Correct answer
        } else {
          questionReplayData = `W${index}`; // Wrong answer with index
        }
      }

      // Add this question's replay data to history
      setReplayDataHistory((prev) => {
        // Avoid duplicate logs for same push
        const newHistory = [...prev, questionReplayData];
        replayDataHistoryRef.current = newHistory; // Update ref immediately
        if (
          newHistory.length === 1 ||
          newHistory[newHistory.length - 1] !==
            newHistory[newHistory.length - 2]
        ) {
          console.log('📊 [REPLAY DATA] Updated:', {
            questionIndex: currentQuestionIndex,
            replayData: questionReplayData,
            totalQuestions: quizGames.length,
            historyLength: newHistory.length,
          });
        }
        return newHistory;
      });

      // For quiz questions, show correct/incorrect feedback
      if (!currentQuiz?.isPoll) {
        setShowCorrectAnswer(true);
      }

      // Clear the timer
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }

      // For poll questions, move on immediately
      // For quiz questions, wait for feedback display
      const delay = currentQuiz?.isPoll
        ? POLL_TRANSITION_DELAY_MS
        : QUIZ_FEEDBACK_DELAY_MS;
      await new Promise((resolve) => setTimeout(resolve, delay));

      // Move to next question or complete
      if (currentQuestionIndex < quizGames.length - 1) {
        // Moving to next question
        setCurrentQuestionIndex((prev) => prev + 1);
        resetQuestionState();
      } else {
        console.log('🎯 [CHALLENGE COMPLETE] All questions finished');
        setQuizInteractionComplete(true);
        handleQuizComplete();
      }
    },
    [
      currentQuestionIndex,
      currentQuiz,
      handleQuizComplete,
      isAnswered,
      quizGames.length,
      resetQuestionState,
      timeUp,
    ],
  );

  const getFeedback = useCallback(() => {
    if (!isAnswered || !currentQuiz) return null;

    // For poll questions, no feedback needed
    if (currentQuiz.isPoll) {
      return null;
    }

    if (timeUp) {
      return {
        text: currentQuiz.feedback?.timeOut || 'Tiden har gått ut!',
        color: 'warning.main',
      };
    }

    if (selectedAnswer === currentQuiz.correctAnswer) {
      return {
        text: currentQuiz.feedback?.correct || 'Rätt svar!',
        color: 'success.main',
      };
    }

    return {
      text: currentQuiz.feedback?.incorrect || 'Fel svar!',
      color: 'error.main',
    };
  }, [currentQuiz, isAnswered, selectedAnswer, timeUp]);

  // Validation effect
  useEffect(() => {
    if (!challengeId || !quizData) {
      console.error('Missing required data');
      setError('Missing required data. Please try again.');
      return;
    }

    if (quizGames.length === 0) {
      console.error('No valid quiz questions found');
      setError('No valid quiz questions found. Please try again.');
      return;
    }

    // Ensure CloudFront cookies are set for image loading
    ensureImageAuth().catch((error) => {
      console.warn('Failed to ensure image auth:', error);
    });
  }, [challengeId, quizData, quizGames.length]);

  // Timer effect
  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [currentQuestionIndex, startTimer]);

  useEffect(() => {
    if (
      showCorrectAnswer &&
      selectedAnswer !== null &&
      currentQuiz &&
      selectedAnswer !== currentQuiz.correctAnswer
    ) {
      setQuizInteractionComplete(true);
    }
  }, [showCorrectAnswer, selectedAnswer, currentQuiz]);

  if (!currentQuiz) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error" sx={{ mb: 2 }}>
          {error || 'No quiz data available. Please try again.'}
        </Typography>
        <Button variant="contained" onClick={onBack} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  const feedback = getFeedback();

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
          {isPoll ? 'Poll Challenge' : 'Quiz Challenge'}
        </Typography>
        {!isPoll && (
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
        )}
      </Box>

      <Box sx={{ px: 2, mb: 4 }}>
        <Box sx={{ display: 'flex', gap: '4px', width: '100%' }}>
          {Array.from({ length: quizGames.length }).map((_, index) => (
            <Box
              key={index}
              sx={{
                flex: 1,
                height: '4px',
                backgroundColor:
                  index <= currentQuestionIndex ? '#C298FC' : '#E0E0E0',
                borderRadius: '2px',
              }}
            />
          ))}
        </Box>
      </Box>

      <Container maxWidth="xs" sx={{ textAlign: 'left' }}>
        {/* Render image when available (image-quiz) */}
        {'imageUrl' in (currentQuiz as unknown as Record<string, unknown>) &&
          (currentQuiz as unknown as { imageUrl?: string }).imageUrl && (
            <Box
              component="img"
              src={(currentQuiz as unknown as { imageUrl?: string }).imageUrl}
              alt="Quiz image"
              sx={{
                width: '100%',
                height: 'auto',
                borderRadius: '12px',
                mb: 3,
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
              }}
            />
          )}
        <Typography
          variant="h5"
          component="h2"
          sx={{ fontWeight: 'bold', color: 'black', mb: 4 }}
        >
          {currentQuiz.question}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {currentQuiz.options.map((option, index) => {
            const isCorrect = index === currentQuiz.correctAnswer;
            const isSelected = index === selectedAnswer;

            let className = '';
            let feedbackText = '';

            // Only show correct/incorrect styling for quiz questions, not polls
            if (isAnswered && !currentQuiz.isPoll) {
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

            // For poll questions, just show a subtle selection indicator
            if (currentQuiz.isPoll && isSelected && isAnswered) {
              className = 'selected';
            }

            return (
              <AnswerButton
                key={index}
                onClick={() => handleAnswerClick(index)}
                disabled={isAnswered}
                className={className}
                sx={
                  currentQuiz.isPoll && isSelected && isAnswered
                    ? {
                        backgroundColor: '#E8E4FF !important',
                        borderColor: '#C298FC',
                        border: '2px solid',
                      }
                    : {}
                }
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

        {feedback && !currentQuiz.isPoll && (
          <Typography
            sx={{ mt: 3, color: feedback.color, textAlign: 'center' }}
          >
            {feedback.text}
          </Typography>
        )}

        {currentQuiz.isPoll && isAnswered && (
          <Typography
            sx={{
              mt: 3,
              color: '#C298FC',
              textAlign: 'center',
              fontWeight: 500,
            }}
          >
            Tack för ditt svar!
          </Typography>
        )}

        {error && (
          <Typography sx={{ mt: 3, color: 'error.main', textAlign: 'center' }}>
            {error}
          </Typography>
        )}
      </Container>
    </Box>
  );
};

export default QuestionGame;
