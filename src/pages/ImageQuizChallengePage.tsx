import * as React from 'react';
import { useState } from 'react';

import { useNavigate, useLocation } from 'react-router-dom';

import { reserveChallenge, playChallenge } from '../api/challenges';
import type { ChallengeData } from '../api/challenges/types';
import ChallengeComplete from '../components/challenges/ChallengeComplete';
import ChallengeIntro from '../components/challenges/ChallengeIntro';
import ImageQuestionGame from '../components/challenges/ImageQuestionGame';
import { constructChallengeImageUrl } from '../utils/imageUrlUtils';

type ChallengeView = 'intro' | 'playing' | 'complete';

const ImageQuizChallengePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const challengeId = (location.state as { challengeId?: string } | null)
    ?.challengeId;

  const [view, setView] = useState<ChallengeView>('intro');
  const [quizData, setQuizData] = useState<ChallengeData | null>(null);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartQuiz = async () => {
    if (!challengeId) {
      setError('No challenge ID provided');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const reserveResponse = await reserveChallenge(challengeId);
      if (!reserveResponse.chdata) {
        setError('Failed to load image quiz data.');
        return;
      }
      await playChallenge(challengeId);
      setQuizData(reserveResponse.chdata);
      setView('playing');
    } catch {
      setError('Failed to start image quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuizComplete = (points: number) => {
    setEarnedPoints(points);
    setView('complete');
  };

  const handleContinue = () => {
    // Navigate back to homepage - data will be automatically refreshed
    navigate('/', { replace: true });
  };

  const handleBack = () => {
    if (view === 'intro') {
      navigate(-1);
    } else if (view === 'playing') {
      setView('intro');
    } else {
      setView('playing');
    }
  };

  if (view === 'intro') {
    const appId = import.meta.env.VITE_APP_ID;
    const imageUrl = quizData
      ? constructChallengeImageUrl(quizData.chimg, quizData.s3folderBase, appId)
      : '/images/image_q.png';

    return (
      <ChallengeIntro
        title="Image Quiz Challenge"
        description="Svara på frågor baserat på bilder!"
        imageUrl={imageUrl}
        points={quizData?.mpoints}
        onStart={handleStartQuiz}
        onBack={handleBack}
        loading={loading}
        error={error}
      />
    );
  }

  if (view === 'playing' && quizData && challengeId) {
    return (
      <ImageQuestionGame
        challengeId={challengeId}
        quizData={quizData}
        onComplete={handleQuizComplete}
        onBack={handleBack}
      />
    );
  }

  if (view === 'complete') {
    return (
      <ChallengeComplete
        title="Quiz klart!"
        headerTitle="Image Quiz Challenge"
        points={earnedPoints}
        onContinue={handleContinue}
      />
    );
  }

  return null;
};

export default ImageQuizChallengePage;
