import * as React from 'react';
import { useEffect } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button'; // type ButtonProps for verbatimModuleSyntax
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useNavigate, Link as RouterLink } from 'react-router-dom';

import {
  PurpleStyledButton,
  CircularArrowIcon,
} from '../../components/common/StyledButtons';


// Locally defined WhiteStyledButton for this page
const WhiteStyledButton = styled(Button)<ButtonProps>(({ theme }) => ({
  backgroundColor: '#FFFFFF',
  color: '#000000',
  height: '52px',
  padding: '18px 24px', // Adjusted for 52px height (52-16)/2
  borderRadius: '28px',
  width: '245px',
  textTransform: 'none',
  fontWeight: 'bold',
  fontSize: '1rem',
  border: `2px solid ${theme.palette.common.white}`,
  boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Slightly darker white on hover
    boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.12)',
  },
  // This button will use the endIcon prop passed to it, e.g., <ArrowForwardIcon />
  // No specific endIcon styling defined here to allow flexibility.
}));

const OnboardingWelcomePage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <Box // Outermost Box for full-width purple background
      sx={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#C298FC', // Purple background for the entire page initially
        display: 'flex',
        flexDirection: 'column', // alignItems: 'center' removed
      }}
    >
      {/* Local Header for OnboardingWelcomePage */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          py: 1.5,
          px: 2,
          position: 'relative', // Needed for absolute positioning of profile icon
          mt: '46px', // Align with global header position
          width: '100%', // Ensure it spans width for positioning
          boxSizing: 'border-box', // Include padding in width calculation
        }}
      >
        <Typography
          variant="h5"
          component={RouterLink}
          to="/"
          sx={{
            textAlign: 'center',
            textTransform: 'uppercase',
            fontWeight: 900,
            textDecoration: 'none',
            color: 'black', // Changed to black text
          }}
        >
          IDENTIMI
        </Typography>
        <IconButton
          component={RouterLink}
          to="/about"
          aria-label="profile"
          sx={{ position: 'absolute', right: 16 }}
        >
          <Avatar sx={{ width: 36, height: 36 }}>
            <img
              src="/images/nonprofil.png"
              alt="Profil"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Avatar>
        </IconButton>
      </Box>
      <Container // Inner Container to constrain content width
        maxWidth="xs"
        sx={{
          width: '100%', // Ensure container takes up its maxWidth
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pt: 2, // Further reduced top padding
          pb: 0, // No bottom padding, to make purple section shorter
          px: 2, // Horizontal padding for content
          position: 'relative', // Needed for zIndex to take effect
          zIndex: 1, // Ensure this container is above the gray background
          // Note: backgroundColor is inherited from parent Box or overridden by subsequent sections
        }}
      >
        {/* Content that should be on purple background starts here */}
        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontSize: '48px',
            fontWeight: 800,
            color: 'black',
            mb: 2,
            lineHeight: '110%',
            textAlign: 'center',
          }}
        >
          Rensa din inkorg med
          <br />
          ett klick
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontSize: '18px',
            fontWeight: 'normal',
            color: 'text.secondary',
            mb: 3,
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          Bli av med oönskade nyhetsbrev och reklam – snabbt och enkelt.
        </Typography>
        <WhiteStyledButton
          variant="contained"
          endIcon={
            <ArrowForwardIcon
              sx={{ color: 'black', fontSize: '1.625rem', marginLeft: 1 }}
            />
          }
          onClick={() => navigate('/create-account')} // Navigera till nästa steg
          sx={{ mb: 6 }} // Dubbel marginal under knappen
        >
          Testa utan kostnad
        </WhiteStyledButton>
        {/* Placeholder för bild */}
        <Box
          sx={{
            width: '268px',
            height: 'auto', // Anpassa höjden efter innehållet (bilden)
            mx: 'auto', // Centrera Box-elementet horisontellt
            borderRadius: '16px',
            mb: 3,
            overflow: 'hidden', // Behåll rundade hörn för bilden
          }}
        >
          <img
            src="/images/welcomescreen.png"
            alt="Välkomstskärm som visar appens funktion"
            style={{
              width: '100%', // Fyll Box-containerns bredd (som är 268px)
              height: 'auto', // Behåll proportioner, höjden anpassas
              display: 'block', // Bra att ha kvar för att undvika extra utrymme
            }}
          />
        </Box>{' '}
        {/* End of welcome image Box */}
        {/* Purple background content ends */}
        {/* Start of Flex container for the two white boxes */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            gap: 3,
            alignItems: 'center',
            marginTop: '-300px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
              textAlign: 'left',
              width: '100%', // Tar upp full bredd av sin flex-förälder
              boxSizing: 'border-box',
            }}
          >
            <Typography
              variant="h5"
              component="h3"
              sx={{ fontSize: '32px', fontWeight: 800, mb: 1, lineHeight: 1.2 }}
            >
              45 % av dina mejl är skräppost – vi fixar det åt dig.
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontSize: '18px',
                fontWeight: 'normal',
                mb: 2,
                color: 'text.secondary',
                lineHeight: 1.5,
              }}
            >
              Du prenumererar på fler e-postlistor än du tror. Vi hjälper dig
              att:
            </Typography>
            <Box
              sx={{
                mt: 2.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              {[
                {
                  icon: '/images/mag.png',
                  alt: 'Förstoringsglas ikon',
                  text: 'Identifiera vilka nyhetsbrev som fyller din inkorg.',
                },
                {
                  icon: '/images/envx.png',
                  alt: 'Brev med kryss ikon',
                  text: 'Avsluta alla oönskade prenumerationer med ett klick.',
                },
                {
                  icon: '/images/talk_percent2.png',
                  alt: 'Pratbubbla med procenttecken ikon',
                  text: 'Få erbjudanden du faktiskt vill ha.',
                },
              ].map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '16px',
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    boxSizing: 'border-box',
                  }}
                >
                  <img
                    src={item.icon}
                    alt={item.alt}
                    style={{
                      width: '55px',
                      height: '55px',
                      marginRight: '16px',
                    }}
                  />
                  <Typography
                    variant="body1"
                    sx={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 'medium',
                      color: 'text.primary',
                      flexGrow: 1,
                    }}
                  >
                    {item.text}
                  </Typography>
                </Box>
              ))}
            </Box>
            <PurpleStyledButton
              variant="contained"
              endIcon={<CircularArrowIcon />}
              onClick={() => navigate('/create-account')}
              sx={{ mt: 3 }} // Marginal ovanför knappen
            >
              Testa utan kostnad
            </PurpleStyledButton>
          </Box>
          {/* Second white box */}
          <Box
            sx={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
              textAlign: 'left',
              width: '100%', // Tar upp full bredd av sin flex-förälder
              boxSizing: 'border-box',
              // mx: 'auto', // Inte längre nödvändigt
              // mb: 4 // Removed, gap from parent flex container will handle spacing
            }}
          >
            <Typography
              variant="h4"
              component="h2"
              sx={{
                fontSize: '36px',
                fontWeight: 800,
                mb: 2.5,
                color: 'black',
              }}
            >
              Så funkar det
            </Typography>
            <Box>
              {[
                {
                  number: '1.',
                  text: 'Logga bara in med ditt Google- eller Outlook-konto.',
                },
                {
                  number: '2.',
                  text: 'Se alla prenumerationer som belamrar din inkorg.*',
                },
                {
                  number: '3.',
                  text: 'Välj enkelt bort det du inte vill ha – vi fixar resten.',
                },
              ].map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    mb: index === 2 ? 3 : 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    component="span"
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '24px',
                      color: 'text.secondary',
                      mr: 1.5,
                      lineHeight: 1.5,
                    }}
                  >
                    {item.number}
                  </Typography>
                  <Typography
                    variant="body1"
                    component="span"
                    sx={{
                      fontSize: '18px',
                      color: 'text.secondary',
                      lineHeight: 1.6,
                    }}
                  >
                    {item.text}
                  </Typography>
                </Box>
              ))}
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 2,
                  fontSize: '14px',
                  color: 'text.secondary',
                  lineHeight: 1.5,
                }}
              >
                * Vi läser aldrig dina personliga e-postmeddelanden, endast
                avsändaradresser för att identifiera e-postlistor.
              </Typography>
            </Box>
          </Box>{' '}
          {/* End of Second white box (Så funkar det) */}
        </Box>{' '}
        {/* End of Flex container for the FIRST TWO white boxes */}
      </Container>{' '}
      {/* End of Inner Container (which is inside the main purple Box and holds purple-bg content) */}
      {/* Start of Light Gray Background Section */}
      <Box
        sx={{
          backgroundColor: '#F5F1F0', // Light gray background
          width: '100%',
          pt: 3, // Padding at the top of the gray section
          pb: 4, // Padding at the bottom of the gray section
          zIndex: 0,
          flexGrow: 1, // Ensure this section expands to push footer down
        }}
      >
        <Container maxWidth="xs" sx={{ px: 2 }}>
          {' '}
          {/* Container for content in gray section */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              gap: 3,
              alignItems: 'center',
            }}
          >
            {' '}
            {/* Flex container for cards in gray section */}
            {/* Card 3: Erbjudanden */}
            <Box
              sx={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                textAlign: 'left',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  borderRadius: '16px',
                  mb: 2.5,
                  overflow: 'hidden',
                }}
              >
                <img
                  src="/images/talk_percent.png"
                  alt="Illustration för erbjudanden"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
              <Typography
                variant="h4"
                component="h2"
                sx={{
                  fontSize: '36px',
                  fontWeight: 800,
                  mb: 1.5,
                  lineHeight: 1.2,
                  color: 'black',
                }}
              >
                Erbjudanden du faktiskt vill ha
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontSize: '18px',
                  fontWeight: 'normal',
                  mb: 3,
                  color: 'text.secondary',
                  lineHeight: 1.6,
                }}
              >
                Säg adjö till spam och hej till personligt anpassade
                erbjudanden. Mindre brus, mer värde – bara relevanta kampanjer
                baserat på dina val.
              </Typography>
            </Box>
            {/* Card 4: Säkerhet och Sekretess */}
            <Box
              sx={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                textAlign: 'left',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  borderRadius: '16px',
                  mb: 2.5,
                  overflow: 'hidden',
                }}
              >
                <img
                  src="/images/enveloplock.png"
                  alt="Säkerhet och sekretess illustration"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </Box>
              <Typography
                variant="h4"
                component="h2"
                sx={{
                  fontSize: '36px',
                  fontWeight: 800,
                  mb: 2,
                  lineHeight: 1.2,
                  color: 'black',
                }}
              >
                Säkerhet och Sekretess
              </Typography>
              <Box sx={{ mb: 2 }}>
                {[
                  'Vi lagrar ingen känslig information.',
                  'Vi säljer aldrig din data.',
                  'GDPR-kompatibelt & transparent.',
                ].map((text, index) => (
                  <Box
                    key={index}
                    sx={{ display: 'flex', alignItems: 'baseline', mb: 1 }}
                  >
                    <FiberManualRecordIcon
                      sx={{ fontSize: '8px', mr: 1.5, color: 'text.secondary' }}
                    />
                    <Typography
                      variant="body1"
                      sx={{
                        fontSize: '18px',
                        color: 'text.secondary',
                        lineHeight: 1.6,
                      }}
                    >
                      {text}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Typography
                variant="body1"
                sx={{
                  fontSize: '18px',
                  color: 'text.primary',
                  mt: 2,
                  mb: 2,
                  fontWeight: 'medium',
                }}
              >
                Redo för en renare inkorg?
              </Typography>
              <PurpleStyledButton
                variant="contained"
                endIcon={<CircularArrowIcon />}
                onClick={() => navigate('/create-account')}
                sx={{ mt: 2, width: '100%' }}
              >
                Testa utan kostnad
              </PurpleStyledButton>
            </Box>{' '}
            {/* End of Card 4: Säkerhet och Sekretess */}
          </Box>{' '}
          {/* End of flex container for cards in gray section */}
        </Container>{' '}
        {/* End of Container in gray section */}
      </Box>{' '}
      {/* End of Light Gray Background Section */}
      {/* New Full-width 200px Purple Box at the bottom */}
      <Box
        sx={{
          height: '200px',
          width: '100%',
          backgroundColor: '#C298FC', // Purple color
          marginTop: 'auto', // Push to the bottom of the flex container
        }}
      />
    </Box> /* End of Outermost purple Box */
  );
};

export default OnboardingWelcomePage;
