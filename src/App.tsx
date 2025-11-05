import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import {
  Routes,
  Route,
  Link as RouterLink,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import AboutPage from './pages/AboutPage';
import GoogleCallbackPage from './pages/auth/GoogleCallbackPage';
import GoogleConfirmSignInPage from './pages/auth/GoogleConfirmSignInPage';
import CreateAccountPage from './pages/CreateAccountPage';
import HomePage from './pages/HomePage';
import ImageQuizChallengePage from './pages/ImageQuizChallengePage';
import ManageSubscriptionsPage from './pages/onboarding/ManageSubscriptionsPage';
import OffersIntroPage from './pages/onboarding/OffersIntroPage';
import OnboardingWelcomePage from './pages/onboarding/OnboardingWelcomePage';
import ScanInboxPage from './pages/onboarding/ScanInboxPage';
import SortingIntroPage from './pages/onboarding/SortingIntroPage';
import PollChallengePage from './pages/PollChallengePage';
import QuizChallengePage from './pages/QuizChallengePage';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const showBackButton =
    location.pathname.startsWith('/onboarding/') &&
    location.pathname !== '/onboarding/welcome';
  const hideAppBar =
    location.pathname === '/onboarding/welcome' ||
    location.pathname === '/create-account' ||
    location.pathname === '/auth/google/confirm-signin' ||
    location.pathname === '/auth/google/callback' ||
    location.pathname.startsWith('/quiz-');

  return (
    <AuthProvider>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          backgroundColor: hideAppBar ? 'transparent' : '#F5F1F0',
        }}
      >
        {!hideAppBar && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center', // Center the IDENTIMI text
              alignItems: 'center',
              py: 1.5,
              px: 2,
              position: 'relative', // For absolute positioning of the icon
              width: '100%', // Se till att Boxen tar full bredd för att positionera knappar korrekt
              flexShrink: 0, // Prevent app bar from shrinking
              mt: '46px', // Add 46px margin to the top
            }}
          >
            {showBackButton && (
              <IconButton
                onClick={() => navigate(-1)}
                aria-label="back"
                sx={{ position: 'absolute', left: 16 }} // Positionera tillbakaknapp till vänster
              >
                <ArrowBackIcon />
              </IconButton>
            )}
            <Typography
              variant="h5"
              component={RouterLink}
              to="/"
              sx={{
                textAlign: 'center',
                textTransform: 'uppercase',
                fontWeight: 900, // Made bolder
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              IDENTIMI
            </Typography>
            <IconButton
              component={RouterLink}
              to="/about"
              aria-label="profile"
              sx={{ position: 'absolute', right: 16 /* theme.spacing(2) */ }}
            >
              <Avatar sx={{ width: 36, height: 36 }}>
                <img
                  src="/images/profil.png"
                  alt="Profil"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Avatar>
            </IconButton>
          </Box>
        )}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto' /* Allow scrolling for long content */,
          }}
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route
              path="/onboarding/welcome"
              element={<OnboardingWelcomePage />}
            />
            <Route path="/create-account" element={<CreateAccountPage />} />
            <Route
              path="/auth/google/confirm-signin"
              element={<GoogleConfirmSignInPage />}
            />
            <Route
              path="/auth/google/callback"
              element={<GoogleCallbackPage />}
            />
            <Route path="/onboarding/scan-inbox" element={<ScanInboxPage />} />
            <Route
              path="/onboarding/sorting-intro"
              element={<SortingIntroPage />}
            />
            <Route
              path="/onboarding/manage-subscriptions"
              element={<ManageSubscriptionsPage />}
            />
            <Route
              path="/onboarding/offers-intro"
              element={<OffersIntroPage />}
            />
            <Route path="/quiz-challenge" element={<QuizChallengePage />} />
            <Route path="/poll-challenge" element={<PollChallengePage />} />
            <Route
              path="/image-quiz-challenge"
              element={<ImageQuizChallengePage />}
            />
            {/* Fler onboarding-rutter kommer här senare */}
          </Routes>
        </Box>
      </Box>
    </AuthProvider>
  );
}

export default App;
