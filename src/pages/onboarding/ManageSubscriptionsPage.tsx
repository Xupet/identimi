import * as React from 'react';
import { useState, useEffect, useRef } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import ErrorIcon from '@mui/icons-material/Error';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper'; // För knappens container
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

import Lottie from 'lottie-react';
import type { LottieRefCurrentProps } from 'lottie-react';
import { useNavigate } from 'react-router-dom';

import {
  UnsubscribeService,
  type UnsubscribeProgress,
} from '../../api/unsubscribe';
import { PurpleStyledButton } from '../../components/common/StyledButtons';

type ManageState = 'managing' | 'cleaning' | 'cleaned';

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

interface Subscription {
  id: string;
  name: string;
  description: string;
  subscribed: boolean;
  fromEmail?: string;
  unsubscribeLink?: string;
}

// Fallback data in case scan results aren't available
const fallbackSubscriptions: Subscription[] = [
  {
    id: 'adidas',
    name: 'Adidas',
    description: 'Sportkläder och skor',
    subscribed: true,
  },
  {
    id: 'hm',
    name: 'H&M',
    description: 'Mode och kläder',
    subscribed: true,
  },
  {
    id: 'netflix',
    name: 'Netflix',
    description: 'Filmer och serier',
    subscribed: true,
  },
];

const CheckedThumbIcon = (
  <Box
    sx={{
      width: 20, // Storlek på tummen
      height: 20,
      borderRadius: '50%',
      backgroundColor: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    }}
  >
    <CheckIcon sx={{ fontSize: 14, color: '#C298FC' }} />
  </Box>
);

const UncheckedThumbIcon = (
  <Box
    sx={{
      width: 20, // Storlek på tummen
      height: 20,
      borderRadius: '50%',
      backgroundColor: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    }}
  />
);

const ManageSubscriptionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [manageState, setManageState] = useState<ManageState>('managing');
  const [animationData, setAnimationData] = useState<object | null>(null);
  const [unsubscribeProgress, setUnsubscribeProgress] = useState<
    UnsubscribeProgress[]
  >([]);
  const lottieRef = useRef<LottieRefCurrentProps>(null);

  // Load scan results and convert to subscriptions format
  useEffect(() => {
    const loadSubscriptions = () => {
      const storedResults = localStorage.getItem('identimi_scan_results');

      if (storedResults) {
        try {
          const scanResults = JSON.parse(storedResults) as ScanResults;

          // Group emails by company/provider
          const companyGroups = new Map<
            string,
            {
              emails: typeof scanResults.subscriptions;
              name: string;
              fromEmail: string;
              unsubscribeLink?: string;
            }
          >();

          scanResults.subscriptions.forEach((email) => {
            // Extract company name from email or use fromName
            let name = email.fromName || '';

            if (!name) {
              // Try to extract company name from email address
              const emailParts = email.from.split('@');
              if (emailParts.length > 1 && emailParts[1]) {
                const domainParts = emailParts[1].split('.');
                const domain = domainParts[0];
                if (domain) {
                  name = domain.charAt(0).toUpperCase() + domain.slice(1);
                } else {
                  name = email.from;
                }
              } else {
                name = email.from;
              }
            }

            // Clean up the name (remove quotes, extra spaces, email prefixes)
            name = name.replace(/['"]/g, '').trim();

            // Remove common email prefixes that don't represent company names
            name = name
              .replace(
                /^(newsletter|noreply|no-reply|info|news|updates|marketing)@?/i,
                '',
              )
              .trim();

            // If name is empty after cleanup, use domain
            if (!name) {
              const emailParts = email.from.split('@');
              if (emailParts.length > 1 && emailParts[1]) {
                const domainParts = emailParts[1].split('.');
                name = domainParts[0] || email.from;
              } else {
                name = email.from;
              }
            }

            // Use the cleaned name as the grouping key (case-insensitive)
            const groupKey = name.toLowerCase();

            if (!companyGroups.has(groupKey)) {
              companyGroups.set(groupKey, {
                emails: [],
                name: name,
                fromEmail: email.from,
                unsubscribeLink: email.unsubscribeLink,
              });
            }

            const group = companyGroups.get(groupKey)!;
            group.emails.push(email);

            // Keep the unsubscribe link if this email has one and we don't have one yet
            if (email.unsubscribeLink && !group.unsubscribeLink) {
              group.unsubscribeLink = email.unsubscribeLink;
            }
          });

          // Convert grouped emails to subscription format
          const convertedSubscriptions: Subscription[] = Array.from(
            companyGroups.values(),
          ).map((group) => {
            // Create description based on email count and subjects
            let description = '';

            if (group.emails.length === 1 && group.emails[0]) {
              // Single email - use its subject or snippet
              description =
                group.emails[0].subject ||
                group.emails[0].snippet ||
                'E-postlista';
            } else {
              // Multiple emails - show count and most common subject pattern
              const subjects = group.emails
                .map((e) => e.subject || '')
                .filter((s) => s.length > 0);

              if (subjects.length > 0 && subjects[0]) {
                // Use the most recent subject but show count
                description = `${subjects[0]} (${group.emails.length} e-posttyper)`;
              } else {
                description = `E-postlista (${group.emails.length} meddelanden)`;
              }
            }

            // Limit description length
            if (description.length > 60) {
              description = description.substring(0, 57) + '...';
            }

            const subscription = {
              id: `company-${group.name.toLowerCase().replace(/\s+/g, '-')}`,
              name: group.name,
              description,
              subscribed: true, // Default ON = will unsubscribe, user turns OFF to keep emails
              fromEmail: group.fromEmail,
              unsubscribeLink: group.unsubscribeLink,
            };

            return subscription;
          });

          // Sort by name for better UX
          convertedSubscriptions.sort((a, b) => a.name.localeCompare(b.name));

          setSubscriptions(convertedSubscriptions);
        } catch (error) {
          console.error('Failed to load scan results:', error);
          setSubscriptions(fallbackSubscriptions);
        }
      } else {
        console.warn('No scan results found, using fallback data');
        setSubscriptions(fallbackSubscriptions);
      }
    };

    loadSubscriptions();
  }, []);

  // Load Lottie animation
  useEffect(() => {
    fetch('/animations/playful_loader.json')
      .then((response) => response.json())
      .then((data) => setAnimationData(data))
      .catch((error) => console.error('Error loading animation:', error));
  }, []);

  // Handle navigation after cleaning
  useEffect(() => {
    if (manageState === 'cleaned' && animationData) {
      const timer = setTimeout(() => {
        lottieRef.current?.pause();
        const navTimer = setTimeout(() => {
          navigate('/onboarding/offers-intro');
        }, 2000); // 2 seconds to view completion message
        return () => clearTimeout(navTimer);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [manageState, animationData, navigate]);

  const handleToggle = (id: string) => {
    setSubscriptions((prev) => {
      const updated = prev.map((sub) => {
        if (sub.id === id) {
          const newSubscribed = !sub.subscribed;
          return { ...sub, subscribed: newSubscribed };
        }
        return sub;
      });

      console.log(
        'All subscriptions after toggle:',
        updated.map((s) => ({ name: s.name, subscribed: s.subscribed })),
      );
      return updated;
    });
  };

  const handleToggleAll = () => {
    setSubscriptions((prev) => {
      // Check if all are currently subscribed (ON) - if so, turn all OFF
      // If any are OFF, turn all ON
      const allSubscribed = prev.every((sub) => sub.subscribed);
      const newSubscribedState = !allSubscribed;

      const updated = prev.map((sub) => ({
        ...sub,
        subscribed: newSubscribedState,
      }));

      console.log(
        `Toggled all subscriptions to: ${newSubscribedState ? 'ON' : 'OFF'}`,
        updated.map((s) => ({ name: s.name, subscribed: s.subscribed })),
      );
      return updated;
    });
  };

  const handleUnsubscribeSelected = async () => {
    const toUnsubscribe = subscriptions.filter((sub) => sub.subscribed);

    // Debug logging to see what's being filtered
    console.log(
      'All subscriptions:',
      subscriptions.map((s) => ({ name: s.name, subscribed: s.subscribed })),
    );
    console.log(
      'To unsubscribe:',
      toUnsubscribe.map((s) => ({ name: s.name, subscribed: s.subscribed })),
    );

    // Safety check - don't proceed if no companies are selected for unsubscribe
    if (toUnsubscribe.length === 0) {
      console.log('No companies selected for unsubscribe');
      return;
    }

    // Safety check - confirm if too many companies are selected (might be a bug)
    if (toUnsubscribe.length > subscriptions.length * 0.5) {
      const confirmMessage = `Du har valt att avregistrera från ${toUnsubscribe.length} av ${subscriptions.length} företag. Är du säker?`;
      if (!window.confirm(confirmMessage)) {
        return;
      }
    }

    setManageState('cleaning');

    try {
      // Use real unsubscribe service
      const result = await UnsubscribeService.unsubscribeMultiple(
        toUnsubscribe.map((sub) => ({
          id: sub.id,
          name: sub.name,
          unsubscribeLink: sub.unsubscribeLink,
        })),
        (progress: UnsubscribeProgress[]) => {
          setUnsubscribeProgress(progress);
        },
      );

      console.log(
        `Unsubscribe completed: ${result.successful} successful, ${result.failed} failed`,
      );

      // Store successful count for use in OffersIntroPage (not total attempted)
      localStorage.setItem(
        'identimi_unsubscribed_count',
        result.successful.toString(),
      );

      // Store detailed results for potential display
      localStorage.setItem(
        'identimi_unsubscribe_results',
        JSON.stringify(result),
      );

      setManageState('cleaned');
    } catch (error) {
      console.error('Failed to unsubscribe:', error);
      // Store 0 successful if error occurred
      localStorage.setItem('identimi_unsubscribed_count', '0');
      setManageState('cleaned');
    }
  };

  // Managing state - show subscription list
  if (manageState === 'managing') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Container
          maxWidth="xs"
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            py: 2,
            px: 2,
            marginTop: '-30px',
          }}
        >
          <Typography
            variant="h5"
            component="h1"
            sx={{
              fontSize: '32px',
              lineHeight: 1.1,
              fontWeight: '800',
              mb: 0.5,
              textAlign: 'center',
            }}
          >
            Avsluta oönskade prenumerationer
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', mb: 2, textAlign: 'center' }}
          >
            Stäng av för företag du vill FORTSÄTTA få e-post från.
          </Typography>

          {/* Toggle All Section */}
          {subscriptions.length > 0 && (
            <Paper
              elevation={0}
              sx={{
                backgroundColor: 'white',
                borderRadius: '12px',
                mb: 2,
                p: '12px 16px',
                border: '2px solid #C298FC',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: '600',
                      fontSize: '1rem',
                      color: 'black',
                      mb: 0.5,
                    }}
                  >
                    Välj alla
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.8rem',
                      color: 'text.secondary',
                    }}
                  >
                    {subscriptions.every((sub) => sub.subscribed)
                      ? 'Alla prenumerationer är valda för avregistrering'
                      : subscriptions.some((sub) => sub.subscribed)
                        ? `${subscriptions.filter((sub) => sub.subscribed).length} av ${subscriptions.length} valda`
                        : 'Inga prenumerationer valda för avregistrering'}
                  </Typography>
                </Box>
                <Switch
                  edge="end"
                  checked={subscriptions.every((sub) => sub.subscribed)}
                  onChange={handleToggleAll}
                  icon={UncheckedThumbIcon}
                  checkedIcon={CheckedThumbIcon}
                  sx={{
                    width: 48,
                    height: 28,
                    padding: 0,
                    '& .MuiSwitch-switchBase': {
                      padding: 0,
                      margin: '4px',
                      transitionDuration: '300ms',
                      '&.Mui-checked': {
                        transform: 'translateX(20px)',
                        '& + .MuiSwitch-track': {
                          backgroundColor: '#C298FC',
                          opacity: 1,
                          border: 0,
                        },
                        '&.Mui-disabled + .MuiSwitch-track': {
                          opacity: 0.5,
                        },
                        '&:hover': {
                          backgroundColor: 'rgba(194, 152, 252, 0.08)',
                        },
                      },
                      '&.Mui-disabled .MuiSwitch-thumb': {},
                      '&.Mui-disabled + .MuiSwitch-track': {},
                      '&:hover': {},
                    },
                    '& .MuiSwitch-thumb': {},
                    '& .MuiSwitch-track': {
                      borderRadius: 28 / 2,
                      backgroundColor: '#E0E0E0',
                      opacity: 1,
                      transition: 'background-color .3s',
                    },
                  }}
                />
              </Box>
            </Paper>
          )}

          {subscriptions.length === 0 ? (
            <Typography variant="body2" sx={{ textAlign: 'center', mt: 4 }}>
              Laddar dina prenumerationer...
            </Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {subscriptions.map((sub) => (
                <Paper
                  key={sub.id}
                  elevation={0}
                  sx={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    mb: 1.5,
                    p: '8px 16px',
                  }}
                >
                  <ListItem sx={{ p: 0 }}>
                    <ListItemText
                      primary={sub.name}
                      secondary={sub.description}
                      primaryTypographyProps={{ fontWeight: 'medium' }}
                      secondaryTypographyProps={{
                        fontSize: '0.8rem',
                        color: 'text.secondary',
                      }}
                    />
                    <Switch
                      edge="end"
                      checked={sub.subscribed}
                      onChange={() => handleToggle(sub.id)}
                      icon={UncheckedThumbIcon}
                      checkedIcon={CheckedThumbIcon}
                      sx={{
                        width: 48, // Total bredd på switchen (M3-liknande)
                        height: 28, // Total höjd på switchen (M3-liknande)
                        padding: 0,
                        '& .MuiSwitch-switchBase': {
                          padding: 0,
                          margin: '4px', // (TrackHeight - ThumbHeight) / 2 => (28-20)/2 = 4px
                          transitionDuration: '300ms',
                          '&.Mui-checked': {
                            transform: 'translateX(20px)', // SwitchWidth - ThumbWidth - 2*Margin = 48-20-2*4 = 20
                            // color: '#fff', // Hanteras av checkedIcon
                            '& + .MuiSwitch-track': {
                              backgroundColor: '#C298FC',
                              opacity: 1,
                              border: 0,
                            },
                            '&.Mui-disabled + .MuiSwitch-track': {
                              opacity: 0.5,
                            },
                            '&:hover': {
                              backgroundColor: 'rgba(194, 152, 252, 0.08)', // Hover för checked base
                            },
                          },
                          '&.Mui-disabled .MuiSwitch-thumb': {
                            // color: theme.palette.grey[100],
                          },
                          '&.Mui-disabled + .MuiSwitch-track': {
                            // opacity: theme.palette.mode === 'light' ? 0.7 : 0.3,
                          },
                          '&:hover': {
                            // Gäller för unchecked hover om ingen specifik Mui-checked hover finns
                            // backgroundColor: 'rgba(0, 0, 0, 0.04)', // Generic hover for unchecked base
                          },
                        },
                        '& .MuiSwitch-thumb': {
                          // Handled by icon and checkedIcon props
                        },
                        '& .MuiSwitch-track': {
                          borderRadius: 28 / 2, // Pill-form
                          backgroundColor: '#E0E0E0', // Grå bakgrund för avstängd (M3-liknande)
                          opacity: 1,
                          transition: 'background-color .3s',
                        },
                      }}
                    />
                  </ListItem>
                </Paper>
              ))}
            </List>
          )}
        </Container>

        <Paper
          elevation={3}
          sx={{
            position: 'sticky',
            bottom: 0,
            left: 0,
            right: 0,
            p: 2,
            backgroundColor: 'background.default',
          }}
        >
          <PurpleStyledButton
            onClick={handleUnsubscribeSelected}
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            disabled={subscriptions.length === 0}
          >
            Avregistrera valda
          </PurpleStyledButton>
        </Paper>
      </Box>
    );
  }

  // Cleaning state - show detailed progress
  if (manageState === 'cleaning') {
    return (
      <Container
        maxWidth="xs"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          py: 2,
        }}
      >
        <Typography
          variant="h5"
          component="h1"
          sx={{
            fontSize: '24px',
            lineHeight: 1.1,
            fontWeight: '800',
            mb: 2,
            textAlign: 'center',
          }}
        >
          Avregistrerar från listor
        </Typography>

        {unsubscribeProgress.length > 0 && (
          <>
            <LinearProgress
              variant="determinate"
              value={
                (unsubscribeProgress.filter((p) => p.status !== 'pending')
                  .length /
                  unsubscribeProgress.length) *
                100
              }
              sx={{ mb: 3, height: 8, borderRadius: 4 }}
            />

            <List sx={{ flexGrow: 1, overflow: 'auto' }}>
              {unsubscribeProgress.map((progress, index) => (
                <ListItem key={index} sx={{ px: 0, py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {progress.status === 'pending' && (
                      <Box sx={{ width: 20, height: 20 }} />
                    )}
                    {progress.status === 'processing' && (
                      <CircularProgress size={20} />
                    )}
                    {progress.status === 'success' && (
                      <CheckIcon sx={{ color: 'green', fontSize: 20 }} />
                    )}
                    {progress.status === 'failed' && (
                      <ErrorIcon sx={{ color: 'red', fontSize: 20 }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={progress.companyName}
                    secondary={
                      progress.status === 'processing'
                        ? 'Öppnar avregistreringslänk...'
                        : progress.status === 'success'
                          ? `Länk öppnad ${progress.method === 'mailto' ? '(e-post)' : '(webblänk)'}`
                          : progress.status === 'failed'
                            ? `Misslyckades: ${progress.error}`
                            : 'Väntar...'
                    }
                    primaryTypographyProps={{
                      fontWeight: 'medium',
                      fontSize: '0.9rem',
                    }}
                    secondaryTypographyProps={{
                      fontSize: '0.8rem',
                      color:
                        progress.status === 'success'
                          ? 'green'
                          : progress.status === 'failed'
                            ? 'red'
                            : 'text.secondary',
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}

        {unsubscribeProgress.length === 0 && (
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Förbereder avregistrering...
            </Typography>
          </Box>
        )}
      </Container>
    );
  }

  // Cleaned state - show completion
  if (manageState === 'cleaned') {
    const successfulCount = unsubscribeProgress.filter(
      (p) => p.status === 'success',
    ).length;
    const failedCount = unsubscribeProgress.filter(
      (p) => p.status === 'failed',
    ).length;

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
        }}
      >
        {animationData && (
          <Lottie
            lottieRef={lottieRef}
            animationData={animationData}
            loop={false}
            style={{
              width: 156,
              height: 156,
              marginBottom: '32px',
            }}
          />
        )}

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
          Rensning klar!
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
          {successfulCount > 0 &&
            failedCount === 0 &&
            `${successfulCount} avregistreringslänkar öppnades. Slutför processen i de nya flikarna.`}
          {successfulCount > 0 &&
            failedCount > 0 &&
            `${successfulCount} länkar öppnades, ${failedCount} misslyckades.`}
          {successfulCount === 0 &&
            failedCount > 0 &&
            `${failedCount} länkar kunde inte öppnas.`}
          {successfulCount === 0 &&
            failedCount === 0 &&
            'Inga avregistreringslänkar hittades.'}
        </Typography>
      </Container>
    );
  }

  // Default loading state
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
      <Typography>Laddar...</Typography>
    </Container>
  );
};

export default ManageSubscriptionsPage;
