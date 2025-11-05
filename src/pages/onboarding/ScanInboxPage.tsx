import * as React from 'react';
import { useState, useEffect, useRef } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper'; // För kortvyn
import Typography from '@mui/material/Typography';

import Lottie from 'lottie-react';
import type { LottieRefCurrentProps } from 'lottie-react';
import { useNavigate } from 'react-router-dom';

import { GoogleAuthApi } from '../../api/auth';
import { GmailApi } from '../../api/gmail';
import { PurpleStyledButton } from '../../components/common/StyledButtons'; // Import the shared button
import { useAuth } from '../../contexts/AuthContext';

interface ScanResults {
  subscriptions: Array<{
    id: string;
    from: string;
    fromName?: string;
    subject: string;
    date: string;
    snippet: string;
    isSubscription: boolean;
    unsubscribeLink?: string;
  }>;
  scanDate: string;
  totalFound: number;
}

type ScanState = 'initial' | 'scanning' | 'results';

const benefits = [
  'Vi listar alla nyhetsbrev och reklam som belamrar din inkorg.',
  'Avsluta enkelt de utskick som du inte längre vill få.',
  'Få personligt anpassade erbjudanden du faktiskt vill ha.',
];

const ScanInboxPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scanState, setScanState] = useState<ScanState>('initial');
  const [error, setError] = useState<string | null>(null);
  const [needsReauth, setNeedsReauth] = useState(false);
  const [animationData, setAnimationData] = useState<object | null>(null);
  const [scanResults, setScanResults] = useState<ScanResults | null>(null);
  const lottieRef = useRef<LottieRefCurrentProps>(null);

  // Load Lottie animation
  useEffect(() => {
    fetch('/animations/playful_loader.json')
      .then((response) => response.json())
      .then((data) => setAnimationData(data))
      .catch((error) => console.error('Error loading animation:', error));
  }, []);

  // Navigation is now handled directly in handleStartScan

  const handleReAuthenticate = () => {
    // Redirect to Google OAuth with Gmail scopes
    const authUrl = GoogleAuthApi.getAuthorizationUrl();
    window.location.href = authUrl;
  };

  const handleStartScan = async () => {
    if (!user?.accessToken) {
      setError('Du måste vara inloggad för att scanna din inkorg');
      return;
    }

    setScanState('scanning');
    setError(null);
    setNeedsReauth(false);

    try {
      // Scan for subscription emails
      const subscriptionEmails = await GmailApi.scanForSubscriptions(
        user.accessToken,
      );

      const results: ScanResults = {
        subscriptions: subscriptionEmails,
        scanDate: new Date().toISOString(),
        totalFound: subscriptionEmails.length,
      };

      // Store the results in localStorage for use in other pages
      localStorage.setItem('identimi_scan_results', JSON.stringify(results));

      setScanResults(results);
      // Skip showing results, go directly to sorting intro
      navigate('/onboarding/sorting-intro');
    } catch (err) {
      console.error('Failed to scan inbox:', err);

      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      if (
        errorMessage.includes('Gmail API access denied') ||
        errorMessage.includes('Missing required Gmail scopes')
      ) {
        setError(
          'Gmail-behörigheter saknas. Du behöver logga in igen och ge tillgång till din Gmail.',
        );
        setNeedsReauth(true);
      } else if (errorMessage.includes('Token may be expired')) {
        setError(
          'Dina inloggningsuppgifter har gått ut. Logga in igen för att scanna din inkorg.',
        );
        setNeedsReauth(true);
      } else if (errorMessage.includes('403')) {
        setError(
          'Åtkomst nekad till Gmail. Kontrollera dina behörigheter och försök igen.',
        );
        setNeedsReauth(true);
      } else if (errorMessage.includes('401')) {
        setError('Autentisering misslyckades. Logga in igen.');
        setNeedsReauth(true);
      } else {
        setError(
          'Kunde inte scanna din inkorg. Försök igen eller kontrollera dina behörigheter.',
        );
        setNeedsReauth(false);
      }

      setScanState('initial');
    }
  };

  const handleUseDemoData = () => {
    // Create demo scan results
    const demoResults: ScanResults = {
      subscriptions: [
        {
          id: 'demo-1',
          from: 'newsletter@adidas.com',
          fromName: 'Adidas',
          subject: 'Nya produkter och erbjudanden',
          date: new Date().toISOString(),
          snippet: 'Upptäck våra senaste kollektioner...',
          isSubscription: true,
          unsubscribeLink: 'https://example.com/unsubscribe',
        },
        {
          id: 'demo-2',
          from: 'offers@hm.com',
          fromName: 'H&M',
          subject: 'Veckoerbjudanden',
          date: new Date().toISOString(),
          snippet: 'Spara upp till 50% på utvalda artiklar...',
          isSubscription: true,
          unsubscribeLink: 'https://example.com/unsubscribe',
        },
        {
          id: 'demo-3',
          from: 'newsletter@netflix.com',
          fromName: 'Netflix',
          subject: 'Nya filmer och serier',
          date: new Date().toISOString(),
          snippet: 'Se vad som är nytt denna månad...',
          isSubscription: true,
          unsubscribeLink: 'https://example.com/unsubscribe',
        },
        {
          id: 'demo-4',
          from: 'marketing@zalando.se',
          fromName: 'Zalando',
          subject: 'Din personliga rea',
          date: new Date().toISOString(),
          snippet: 'Hitta perfekta skor och kläder...',
          isSubscription: true,
          unsubscribeLink: 'https://example.com/unsubscribe',
        },
        {
          id: 'demo-5',
          from: 'info@booking.com',
          fromName: 'Booking.com',
          subject: 'Reseerbjudanden',
          date: new Date().toISOString(),
          snippet: 'Boka din nästa resa med rabatt...',
          isSubscription: true,
          unsubscribeLink: 'https://example.com/unsubscribe',
        },
      ],
      scanDate: new Date().toISOString(),
      totalFound: 24, // Demo count
    };

    // Store demo results
    localStorage.setItem('identimi_scan_results', JSON.stringify(demoResults));

    setScanResults(demoResults);
    setScanState('results');
    setError(null);
    setNeedsReauth(false);
  };

  // Get top senders for display
  const getTopSenders = () => {
    if (!scanResults?.subscriptions) return [];

    const senderCounts = new Map<string, { count: number; name?: string }>();

    scanResults.subscriptions.forEach((email) => {
      const sender = email.from;
      const existing = senderCounts.get(sender) || { count: 0 };
      senderCounts.set(sender, {
        count: existing.count + 1,
        name: email.fromName || existing.name,
      });
    });

    return Array.from(senderCounts.entries())
      .map(([email, data]) => ({
        email,
        count: data.count,
        name: data.name,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  // Initial state - show scan intro
  if (scanState === 'initial') {
    return (
      <Container
        maxWidth="xs"
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          boxSizing: 'border-box',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            borderRadius: '20px',
            p: 3,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              width: { xs: 100, sm: 120 },
              height: { xs: 100, sm: 120 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
              mx: 'auto',
            }}
          >
            <img
              src="/images/search.png"
              alt="Scanna inkorg ikon"
              style={{ width: '60%', height: 'auto' }}
            />
          </Box>

          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontSize: '32px',
              lineHeight: 1.1,
              fontWeight: 800,
              fontFamily: "'Inter Display', 'Inter', sans-serif",
              mb: 2.5,
              color: 'black',
            }}
          >
            Dags att scanna din inkorg
          </Typography>

          <List sx={{ mb: 2.5, textAlign: 'left' }}>
            {benefits.map((text, index) => (
              <ListItem
                key={index}
                sx={{ pl: 0, alignItems: 'flex-start', py: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: 'auto', mr: 1.5, mt: '4px' }}>
                  <img
                    src="/images/check.png"
                    alt="Check"
                    style={{ width: 20, height: 20 }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={text}
                  sx={{
                    color: 'text.secondary',
                    '& .MuiListItemText-primary': { fontSize: '18px' },
                  }}
                />
              </ListItem>
            ))}
          </List>

          <Typography
            variant="caption"
            display="block"
            sx={{ mb: 3, color: 'text.secondary', textAlign: 'left', px: 1 }}
          >
            Vi läser aldrig dina personliga e-postmeddelanden, endast
            avsändaradresser för att identifiera e-postlistor.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {needsReauth ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <PurpleStyledButton
                onClick={handleReAuthenticate}
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{ minWidth: 200 }}
              >
                Logga in igen
              </PurpleStyledButton>
              <PurpleStyledButton
                onClick={handleUseDemoData}
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  minWidth: 200,
                  color: 'primary.main',
                  borderColor: 'primary.main',
                  '&:hover': {
                    borderColor: 'primary.dark',
                    backgroundColor: 'primary.light',
                  },
                }}
              >
                Fortsätt med demodata
              </PurpleStyledButton>
            </Box>
          ) : (
            <PurpleStyledButton
              onClick={handleStartScan}
              variant="contained"
              disabled={!user}
              endIcon={<ArrowForwardIcon />}
              sx={{ minWidth: 200 }}
            >
              Starta sökning
            </PurpleStyledButton>
          )}

          {!user && (
            <Typography
              variant="caption"
              display="block"
              sx={{ mt: 2, color: 'text.secondary' }}
            >
              Du måste vara inloggad för att scanna din inkorg
            </Typography>
          )}
        </Paper>
      </Container>
    );
  }

  // Scanning or results state - show progress/results
  if (!animationData && (scanState === 'scanning' || scanState === 'results')) {
    return (
      <Container
        maxWidth="xs"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <Typography>Laddar animation...</Typography>
      </Container>
    );
  }

  const topSenders = getTopSenders();

  return (
    <Container
      maxWidth="xs"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        minHeight: 'calc(100vh - 64px - 56px)',
        py: 4,
        marginTop: '-100px',
      }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        loop={scanState === 'scanning'}
        style={{
          width: 120,
          height: 120,
          marginBottom: '24px',
        }}
      />

      <Typography
        variant="h5"
        component="h1"
        sx={{
          fontSize: '32px',
          lineHeight: 1.1,
          fontWeight: 800,
          fontFamily: "'Inter Display', 'Inter', sans-serif",
          mb: 1,
          color: 'black',
        }}
      >
        {scanState === 'scanning' ? 'Söker nyhetsbrev' : 'Sökning klar!'}
      </Typography>

      {scanState === 'scanning' ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>
          Första genomsökningen kan ta lite tid...
        </Typography>
      ) : scanResults ? (
        <Box sx={{ mt: 2, width: '100%', maxWidth: 400 }}>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              color: 'primary.main',
              fontWeight: 600,
            }}
          >
            Hittade {scanResults.totalFound} prenumerationer
          </Typography>

          {topSenders.length > 0 && (
            <>
              <Typography
                variant="body2"
                sx={{
                  mb: 1,
                  color: 'text.secondary',
                  textAlign: 'left',
                }}
              >
                Mest aktiva avsändare:
              </Typography>

              <List sx={{ py: 0 }}>
                {topSenders.map((sender) => (
                  <ListItem
                    key={sender.email}
                    sx={{
                      py: 0.5,
                      px: 0,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <ListItemText
                      primary={sender.name || sender.email}
                      primaryTypographyProps={{
                        variant: 'body2',
                        sx: { fontWeight: 500 },
                      }}
                      secondary={sender.name ? sender.email : undefined}
                      secondaryTypographyProps={{
                        variant: 'caption',
                        sx: { color: 'text.disabled' },
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'primary.main',
                        fontWeight: 600,
                        minWidth: 'auto',
                      }}
                    >
                      {sender.count}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </Box>
      ) : (
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>
          Din inkorg har sökts igenom.
        </Typography>
      )}
    </Container>
  );
};

export default ScanInboxPage;
