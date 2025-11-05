import * as React from 'react';
import { useState } from 'react';

import { useNavigate, useLocation } from 'react-router-dom';

import { reserveChallenge, playChallenge } from '../api/challenges';
import type { ChallengeData } from '../api/challenges/types';
import ChallengeComplete from '../components/challenges/ChallengeComplete';
import ChallengeIntro from '../components/challenges/ChallengeIntro';
import QuestionGame from '../components/challenges/QuestionGame';
import { constructChallengeImageUrl } from '../utils/imageUrlUtils';

type ChallengeView = 'intro' | 'playing' | 'complete';

const PollChallengePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { challengeId } = location.state || {};

  const [view, setView] = useState<ChallengeView>('intro');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<ChallengeData | null>(null);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const handleStartPoll = async () => {
    if (!challengeId) {
      setError('Challenge ID is missing. Please try again.');
      return;
    }

    console.log('🎯 [CHALLENGE FLOW] Starting poll challenge:', challengeId);
    setLoading(true);
    setError(null);

    try {
      // First reserve the challenge to get the poll data
      console.log(
        '📋 [CHALLENGE FLOW] Step 1: Reserving challenge with getdata="1"',
      );
      const reserveResponse = await reserveChallenge(challengeId);
      console.log('📋 [CHALLENGE FLOW] Reserve response:', {
        cid: reserveResponse.cid,
        ecode: reserveResponse.ecode,
        hasChdata: !!reserveResponse.chdata,
        chdataKeys: reserveResponse.chdata
          ? Object.keys(reserveResponse.chdata)
          : null,
        cgames: reserveResponse.chdata?.cgames,
        name: reserveResponse.chdata?.name,
        mpoints: reserveResponse.chdata?.mpoints,
        mgdataLength: reserveResponse.chdata?.mgdata?.length,
      });

      if (
        !reserveResponse.chdata ||
        !Array.isArray(reserveResponse.chdata.mgdata)
      ) {
        console.error(
          '❌ [CHALLENGE FLOW] Invalid poll data received:',
          reserveResponse,
        );
        setError('Failed to load poll data. Please try again.');
        return;
      }

      // Start the challenge
      console.log('▶️ [CHALLENGE FLOW] Step 2: Starting challenge play');
      const playResponse = await playChallenge(challengeId);
      console.log('▶️ [CHALLENGE FLOW] Play response:', {
        ecode: playResponse.ecode,
        hasActiveStats: !!playResponse.active_stats,
        activeStats: playResponse.active_stats,
      });

      // Store the poll data and move to playing view
      setQuizData(reserveResponse.chdata);
      setView('playing');
    } catch (err) {
      console.error('❌ [CHALLENGE FLOW] Failed to start poll:', err);
      setError('Failed to start poll. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePollComplete = (points: number) => {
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

  if (!challengeId) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Error: No challenge selected. Please select a challenge first.</p>
      </div>
    );
  }

  if (view === 'intro') {
    const appId = import.meta.env.VITE_APP_ID;
    const imageUrl = quizData
      ? constructChallengeImageUrl(quizData.chimg, quizData.s3folderBase, appId)
      : '/images/poll.png';

    return (
      <ChallengeIntro
        title="Poll Challenge"
        description="Dela din åsikt och samla poäng!"
        imageUrl={imageUrl}
        points={quizData?.mpoints}
        onStart={handleStartPoll}
        onBack={handleBack}
        loading={loading}
        error={error}
      />
    );
  }

  if (view === 'playing' && quizData) {
    return (
      <QuestionGame
        challengeId={challengeId}
        quizData={quizData}
        isPoll={true}
        onComplete={handlePollComplete}
        onBack={handleBack}
      />
    );
  }

  if (view === 'complete') {
    return (
      <ChallengeComplete
        title="Poll avklartat!"
        headerTitle="Poll Challenge"
        points={earnedPoints}
        onContinue={handleContinue}
      />
    );
  }

  return null;
};

export default PollChallengePage;
