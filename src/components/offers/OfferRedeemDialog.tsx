import * as React from 'react';
import { useEffect, useState } from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { PurpleStyledButton } from '../common/StyledButtons';

import {
  constructShopImageUrl,
  ensureImageAuth,
} from '../../utils/imageUrlUtils';

import { getProductDetails, purchaseProduct } from '../../api/shop/endpoints';
import type { PurchaseResponse, ShopItemDetails } from '../../api/shop/types';

interface OfferRedeemDialogProps {
  open: boolean;
  onClose: () => void;
  fullProductId: string; // format provid:prodid
  purchaseResponse?: PurchaseResponse; // Pass the already successful purchase response
}

export const OfferRedeemDialog: React.FC<OfferRedeemDialogProps> = ({
  open,
  onClose,
  fullProductId,
  purchaseResponse,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [purchase, setPurchase] = useState<PurchaseResponse | null>(null);
  const [productDetails, setProductDetails] = useState<ShopItemDetails | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setPurchase(null);
      setProductDetails(null);
      setCopied(false);

      try {
        // Step 0: Ensure CloudFront cookies are set for image loading
        await ensureImageAuth();

        // Step 1: Fetch product details to get offer information
        const details = await getProductDetails([fullProductId]);
        const product = details.items?.find(
          (d) => `${d.pid}:${d.id}` === fullProductId,
        );

        if (!product) {
          throw new Error('Kunde inte hämta produktinformation');
        }

        setProductDetails(product);

        // Step 2: Use provided purchase response or make a new purchase
        if (purchaseResponse) {
          setPurchase(purchaseResponse);
        } else {
          // Fallback: make a new purchase (for backward compatibility)
          const serverPrice = Number(product.cost);
          if (Number.isNaN(serverPrice)) {
            throw new Error('Kunde inte hämta pris för varan');
          }

          const resp = await purchaseProduct(fullProductId, serverPrice);
          setPurchase(resp);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Köp misslyckades');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [open, fullProductId, purchaseResponse]);

  const code = purchase?.cc || '';

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Kunde inte kopiera koden');
    }
  };

  // Construct the offer image URL
  const offerImageUrl = productDetails
    ? constructShopImageUrl(
        productDetails.url || productDetails.s3csv || '',
        productDetails.pid,
        import.meta.env.VITE_APP_ID,
      )
    : '';

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDialog-paper': {
          margin: 0,
          borderRadius: 0,
          position: 'relative',
          overflow: 'hidden',
        },
      }}
    >
      {/* Background Image */}
      {offerImageUrl && (
        <Box
          component="img"
          src={offerImageUrl}
          alt={productDetails?.name || 'Offer background'}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        />
      )}

      {/* Overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(194,152,252,0.7)',
          zIndex: 1,
        }}
      />
      {/* Header */}
      <Box
        sx={{
          position: 'absolute',
          top: '46px',
          left: 0,
          right: 0,
          px: 2,
          py: 1,
          zIndex: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '36px',
          }}
        >
          <IconButton
            onClick={onClose}
            sx={{
              width: '28px',
              height: '28px',
              color: '#1b1b1b',
            }}
          >
            <ArrowBackIcon />
          </IconButton>

          <Typography
            sx={{
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: '20px',
              lineHeight: 1.1,
              color: '#1b1b1b',
              letterSpacing: '-0.2px',
            }}
          >
            Använd erbjudande
          </Typography>

          <Box sx={{ width: '28px' }} />
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          transform: 'translateY(-50%)',
          px: 2,
          pb: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          zIndex: 2,
        }}
      >
        {loading && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: 4,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        {!loading && error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        {!loading && !error && purchase && productDetails && (
          <Box
            sx={{
              width: '100%',
              maxWidth: '400px',
              bgcolor: 'white',
              borderRadius: '16px',
              p: 2.5,
              boxShadow:
                '0px 2px 1px 0px rgba(0,0,0,0.05), 0px 0px 1px 0px rgba(0,0,0,0.25)',
            }}
          >
            {/* Offer Title and Description */}
            <Box sx={{ mb: 2.5 }}>
              <Typography
                sx={{
                  fontFamily: 'Inter',
                  fontWeight: 600,
                  fontSize: '28px',
                  lineHeight: 1.1,
                  color: '#1b1b1b',
                  letterSpacing: '-0.28px',
                  mb: 1,
                }}
              >
                {productDetails.name}
              </Typography>

              <Typography
                sx={{
                  fontFamily: 'Inter',
                  fontWeight: 400,
                  fontSize: '16px',
                  lineHeight: 1.5,
                  color: '#535862',
                }}
              >
                {productDetails.text}
              </Typography>
            </Box>

            {/* Offer Details */}
            <Box sx={{ mb: 2.5 }}>
              {/* Rabattkod */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontSize: '16px',
                    color: '#535862',
                  }}
                >
                  Rabattkod:
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'Inter Display',
                    fontWeight: 800,
                    fontSize: '16px',
                    color: '#c298fc',
                  }}
                >
                  {code || 'XXX XXX'}
                </Typography>
              </Box>

              {/* Giltighetstid */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontSize: '16px',
                    color: '#535862',
                  }}
                >
                  Giltighetstid:
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontSize: '16px',
                    color: '#1b1b1b',
                  }}
                >
                  {productDetails.validto
                    ? new Date(productDetails.validto).getFullYear() -
                      new Date().getFullYear() +
                      ' år'
                    : '2 år'}
                </Typography>
              </Box>

              {/* Poäng */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    fontSize: '16px',
                    color: '#535862',
                  }}
                >
                  Poäng:
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: '#c298fc',
                      borderRadius: '99px',
                      p: 0.25,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <StarIcon sx={{ fontSize: '12px', color: 'white' }} />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: 'Inter',
                      fontWeight: 400,
                      fontSize: '14px',
                      color: '#1b1b1b',
                    }}
                  >
                    {productDetails.cost}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Copy Button */}
            <PurpleStyledButton
              onClick={onCopy}
              disabled={!code}
              endIcon={copied ? <CheckCircleIcon /> : <ContentCopyIcon />}
            >
              {copied ? 'Kopierad!' : 'Kopiera rabattkod'}
            </PurpleStyledButton>
          </Box>
        )}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50px',
          bgcolor: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          zIndex: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <StarIcon sx={{ fontSize: '6px', color: 'black' }} />
          <Typography
            component="a"
            href="https://identimi.com/"
            sx={{
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '9px',
              color: 'black',
              textDecoration: 'none',
              letterSpacing: '-0.22px',
            }}
          >
            identimi.com
          </Typography>
        </Box>
      </Box>
    </Dialog>
  );
};

export default OfferRedeemDialog;
