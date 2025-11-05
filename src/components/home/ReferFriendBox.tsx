import * as React from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

const ReferFriendBox: React.FC = () => {
  const handleShareClick = () => {
    const to = '';
    const subject = encodeURIComponent(
      'Identimi - Få bättre deals och rensa din inkorg!',
    );
    const body = encodeURIComponent(
      'Hej!\n\nJag tycker att du borde testa Identimi – tjänsten som hjälper dig rensa din inkorg från skräpmail och bara behålla de erbjudanden du faktiskt vill ha.\n\n🔍 Enklare inkorg\n🎁 Relevanta rabatter\n🧘 Mer kontroll på din e-post',
    );
    const mailtoLink = `mailto:${to}?subject=${subject}&body=${body}`;

    // window.open(mailtoLink, '_blank');
    window.location.href = mailtoLink;
  };

  return (
    <Box
      sx={{
        backgroundColor: '#C298FC',
        borderRadius: '24px',
        p: '16px', // Set padding to 16px
        height: '140px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center', // Center content vertically
      }}
    >
      <Typography
        component="p"
        sx={{
          fontWeight: 500,
          fontSize: '16px',
          color: 'black',
          textAlign: 'center',
          mb: 2,
        }}
      >
        Tipsa dina vänner att avsluta onödiga abonnemang och få bättre deals.
      </Typography>
      <Button
        onClick={handleShareClick}
        sx={{
          backgroundColor: 'white',
          color: 'black',
          borderRadius: '28px',
          width: '100%', // Use full width of padded container
          height: '52px',
          paddingTop: '17.2px', // (52 - 17.6) / 2
          paddingBottom: '17.2px',
          paddingLeft: '54px',
          paddingRight: '54px',
          textTransform: 'none',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          position: 'relative',
          textAlign: 'center',
          '&:hover': {
            backgroundColor: '#f5f5f5',
          },
        }}
      >
        Dela med vänner
        <Box
          sx={{
            backgroundColor: '#C298FC',
            borderRadius: '50%',
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        >
          <Box
            component="img"
            src="/images/send.png"
            alt="Send icon"
            sx={{ width: 24, height: 24 }} // Adjusted icon size
          />
        </Box>
      </Button>
    </Box>
  );
};

export default ReferFriendBox;
