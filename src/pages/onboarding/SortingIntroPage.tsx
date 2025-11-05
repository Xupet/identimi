import * as React from 'react';
import { useState, useEffect } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useNavigate } from 'react-router-dom';

import { PurpleStyledButton } from '../../components/common/StyledButtons';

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

const SortingIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [numberOfSenders, setNumberOfSenders] = useState(32); // Fallback to placeholder

  useEffect(() => {
    // Load scan results from localStorage
    const storedResults = localStorage.getItem('identimi_scan_results');
    if (storedResults) {
      try {
        const results = JSON.parse(storedResults) as ScanResults;

        // Group emails by company to get the accurate count of unique companies
        const companyGroups = new Map<string, boolean>();

        results.subscriptions.forEach((email) => {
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
          companyGroups.set(groupKey, true);
        });

        // Set the count of unique companies
        setNumberOfSenders(companyGroups.size);
      } catch (error) {
        console.error('Failed to parse scan results:', error);
        // Keep the fallback value
      }
    }
  }, []);

  const handleStartSorting = () => {
    navigate('/onboarding/manage-subscriptions');
  };

  return (
    <Container
      maxWidth="xs"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxSizing: 'border-box',
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Box
          sx={{
            width: 160, // Adjusted image container width
            height: 160, // Adjusted image container height
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 4,
            mx: 'auto',
          }}
        >
          {/* Ersätt med faktisk bild/ikon */}
          <img
            src="/images/env!.png"
            alt="Kuvert"
            style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
          />
        </Box>

        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: '32px',
            lineHeight: 1.1,
            fontWeight: '800',
            mb: 4,
            color: 'black',
          }}
        >
          Du får idag nyhetsbrev och reklam från{' '}
          <Box component="span" sx={{ color: '#C298FC', fontWeight: '800' }}>
            {numberOfSenders}
          </Box>{' '}
          olika företag och butiker.
        </Typography>
      </Box>

      <PurpleStyledButton
        onClick={handleStartSorting}
        variant="contained"
        endIcon={<ArrowForwardIcon />}
        sx={{ mb: '80px', mx: 2, width: 'calc(100% - 32px)' }}
      >
        Starta sortering
      </PurpleStyledButton>
    </Container>
  );
};

export default SortingIntroPage;
