import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button';
import { styled } from '@mui/material/styles';

// Gemensam anpassad ikonkomponent: Svart pil i vit cirkel
export const CircularArrowIcon = () => (
  <Box
    component="span"
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'white',
      borderRadius: '50%',
      width: 36,
      height: 36,
      // marginLeft: 1, // Removed, positioning handled by button
      border: '1px solid rgba(0,0,0,0.1)',
    }}
  >
    <ArrowForwardIcon
      sx={{
        color: 'black',
        fontSize: '1.7rem' /* 20% larger (1.25 * 1.2 = 1.5) */,
      }}
    />
  </Box>
);

// Lila knapp som använder CircularArrowIcon
export const PurpleStyledButton = styled(Button)<ButtonProps>(({ theme }) => ({
  backgroundColor: '#C298FC',
  color: 'black',
  height: '52px',
  // Padding adjusted for centered text and absolute icon: 50px = 16px (icon from edge) + 34px (icon width)
  // Vertical padding calculated as (52px height - 16px font_size) / 2 = 18px
  padding: '18px 54px',
  borderRadius: '26px',
  width: '100%',
  textTransform: 'none',
  fontWeight: 'bold',
  fontSize: '1rem',
  boxShadow: 'none',
  position: 'relative',
  textAlign: 'center',
  '&:hover': {
    backgroundColor: '#A879E0',
    boxShadow: 'none',
  },
  '& .MuiButton-endIcon': {
    position: 'absolute',
    right: theme.spacing(1), // 8px
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'white',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    boxSizing: 'border-box',
    border: 'none',
    margin: 0,
    '& .MuiSvgIcon-root': {
      color: 'black',
      fontSize: '1.5rem', // 24px
    },
  },
}));
