import { useState, useEffect } from 'react';

import LogoutIcon from '@mui/icons-material/Logout';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useNavigate } from 'react-router-dom';

import { deleteUser } from '../api/user';
import { ChallengeList } from '../components/challenges/ChallengeList';
import ReferFriendBox from '../components/home/ReferFriendBox';
import { CurrentOffers } from '../components/offers/CurrentOffers';
import { UserPoints } from '../components/points/UserPoints';
import { PreviousRewards } from '../components/rewards/PreviousRewards';
import { useAuth } from '../contexts/AuthContext';
import { useHomePageData } from '../hooks/useHomePageData';
import OnboardingWelcomePage from './onboarding/OnboardingWelcomePage';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading, signOut } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const homePageData = useHomePageData();

  useEffect(() => {
    // Wait for auth to finish loading before making decisions
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    // If user is authenticated, wait a moment then show home page
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, authLoading]);

  // Show loading while auth is still determining login state
  if (authLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: '#fff',
          gap: 2,
        }}
      >
        <CircularProgress size={60} sx={{ color: '#1a73e8' }} />
        <Typography variant="h6" sx={{ color: '#5f6368' }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  // Only show onboarding if auth is done loading AND user is not authenticated
  if (!authLoading && !isAuthenticated) {
    return <OnboardingWelcomePage />;
  }

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: '#fff',
          gap: 2,
        }}
      >
        <CircularProgress size={60} sx={{ color: '#1a73e8' }} />
        <Typography variant="h6" sx={{ color: '#5f6368' }}>
          Loading your personalized feed...
        </Typography>
      </Box>
    );
  }

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/onboarding/welcome');
    } catch (error) {
      console.error('Failed to logout:', error);
      // Still navigate even if logout fails
      navigate('/onboarding/welcome');
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        'Are you sure you want to delete your account? This action cannot be undone.',
      )
    ) {
      return;
    }

    try {
      setIsDeleting(true);

      const userId = localStorage.getItem('identimi_user');
      if (!userId) {
        throw new Error('No user ID found');
      }

      const userObj = JSON.parse(userId);
      await deleteUser(userObj.id);

      // Clear all local storage
      localStorage.clear();

      // Redirect to welcome page
      navigate('/onboarding/welcome');
    } catch (error) {
      console.error('Failed to delete account:', error);
      alert('Failed to delete account. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Show loading state if any major data is still loading
  const isLoadingData =
    homePageData.userPoints.isLoading ||
    homePageData.shopItems.isLoading ||
    homePageData.challenges.isLoading;
  if (isLoadingData) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Show error state if any major error occurred
  const error =
    homePageData.userPoints.error ||
    homePageData.shopItems.error ||
    homePageData.challenges.error;
  if (error) {
    return (
      <Container disableGutters sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2, color: 'error.main' }}>
          Unable to load data
        </Typography>
        <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
          {error}
        </Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </Container>
    );
  }

  return (
    <Container disableGutters sx={{ pb: 4 }}>
      {/* Mina erbjudanden Section */}
      <CurrentOffers
        shopItems={homePageData.shopItems.items}
        userPoints={homePageData.userPoints.points}
        onPurchaseSuccess={homePageData.refreshUserPoints}
      />

      {/* Tidigare belöningar Section */}
      <PreviousRewards />

      {/* Dina poäng Section */}
      <UserPoints
        points={homePageData.userPoints.points}
        isLoading={homePageData.userPoints.isLoading}
        error={homePageData.userPoints.error}
      />

      {/* Samla poäng Section */}
      <ChallengeList
        challenges={homePageData.challenges.items}
        isLoading={homePageData.challenges.isLoading}
        error={homePageData.challenges.error}
      />

      {/* Container for Refer a Friend and Sort Inbox */}
      <Box sx={{ px: 2 }}>
        <ReferFriendBox />
      </Box>

      {/* Starta ny sortering Section */}
      <Box sx={{ px: 2, my: 3 }}>
        <Box
          sx={{
            bgcolor: 'white',
            borderRadius: '16px',
            boxShadow:
              '0px 2px 1px rgba(0,0,0,0.05), 0px 0px 1px rgba(0,0,0,0.25)',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography
            sx={{ textAlign: 'center', color: '#1B1B1B', fontSize: 16 }}
          >
            Vill du sortera din inkorg igen? Det kan du alltid göra här i din
            profil.
          </Typography>
          <Button
            fullWidth
            onClick={() => navigate('/onboarding/scan-inbox')}
            sx={{
              bgcolor: '#C298FC',
              color: '#1B1B1B',
              borderRadius: '99px',
              textTransform: 'none',
              height: '52px',
              fontSize: 18,
              fontWeight: 600,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              px: 2,
              '&:hover': { bgcolor: '#b084f0' },
            }}
          >
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ fontSize: 18, fontWeight: 600 }}>
              Starta ny sortering
            </Typography>
            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
              <Box
                sx={{
                  bgcolor: 'white',
                  borderRadius: '99px',
                  p: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 28,
                }}
              >
                <Box
                  component="img"
                  src="http://localhost:3845/assets/1ff5c4f23cf579bf019a75aac636d2ac5e6cfcc2.svg"
                  alt="arrow forward"
                  sx={{ width: 20, height: 20 }}
                />
              </Box>
            </Box>
          </Button>
        </Box>
      </Box>

      {/* Kontoåtgärder Section */}
      <Box
        sx={{ my: 3, display: 'flex', flexDirection: 'column', gap: 1, px: 2 }}
      >
        <Button
          fullWidth
          variant="text"
          onClick={handleLogout}
          sx={{
            backgroundColor: 'white',
            color: 'black',
            borderRadius: '24px',
            textTransform: 'none',
            height: '52px',
            paddingTop: '18px',
            paddingBottom: '18px',
            boxShadow: 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            px: 2,
            position: 'relative',
            '&:hover': { backgroundColor: '#f0f0f0' },
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: 600 }}>
            Logga ut
          </Typography>
          <Box
            sx={{
              position: 'absolute',
              right: 16,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <LogoutIcon />
          </Box>
        </Button>
        <Button
          fullWidth
          variant="text"
          onClick={handleDeleteAccount}
          disabled={isDeleting}
          sx={{
            color: 'error.main',
            textTransform: 'none',
            height: '52px',
            paddingTop: '18px',
            paddingBottom: '18px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            px: 2,
            position: 'relative',
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: 600 }}>
            {isDeleting ? 'Raderar konto...' : 'Radera mitt konto'}
          </Typography>
          {isDeleting && (
            <Box
              sx={{
                position: 'absolute',
                right: 16,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <CircularProgress size={20} color="error" />
            </Box>
          )}
        </Button>
      </Box>
    </Container>
  );
};

export default HomePage;
