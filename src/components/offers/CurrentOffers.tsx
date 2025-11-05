import { useRef, useState, createRef, useEffect } from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

import { purchaseProduct } from '../../api/shop/endpoints';
import type { ShopItem } from '../../api/shop/useShopItems';
import type { PurchaseResponse } from '../../api/shop/types';
import { useNotification } from '../../contexts/NotificationContext';
import { PurpleStyledButton } from '../common/StyledButtons';
import OfferRedeemDialog from './OfferRedeemDialog';

const primaryPurple = '#A076F9';

interface CurrentOffersProps {
  shopItems: ShopItem[];
  userPoints: number;
  onPurchaseSuccess?: () => void; // Callback to refresh data after successful purchase
}

export const CurrentOffers: React.FC<CurrentOffersProps> = ({
  shopItems,
  userPoints,
  onPurchaseSuccess,
}) => {
  const { showNotification } = useNotification();
  const [activeOfferIndex, setActiveOfferIndex] = useState(0);
  const [purchasingItemId, setPurchasingItemId] = useState<string | null>(null);
  const [redeemProductId, setRedeemProductId] = useState<string | null>(null);
  const [redeemPurchaseResponse, setRedeemPurchaseResponse] =
    useState<PurchaseResponse | null>(null);

  // Create an array of refs, one for each offer card
  const offerCardRefs = useRef(
    shopItems.map(() => createRef<HTMLDivElement>()),
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const programmaticScrollRef = useRef(false);

  // Update refs when shopItems changes
  useEffect(() => {
    offerCardRefs.current = shopItems.map(() => createRef<HTMLDivElement>());
  }, [shopItems]);

  useEffect(() => {
    if (
      programmaticScrollRef.current &&
      offerCardRefs.current[activeOfferIndex]?.current
    ) {
      offerCardRefs.current[activeOfferIndex].current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'start',
      });
      programmaticScrollRef.current = false;
    }
  }, [activeOfferIndex]);

  useEffect(() => {
    const currentScrollContainer = scrollContainerRef.current;
    if (currentScrollContainer && offerCardRefs.current.length > 0) {
      const observerOptions = {
        root: currentScrollContainer,
        rootMargin: '0px',
        threshold: 0.51,
      };

      const callback = (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            const cardElement = entry.target as HTMLElement;
            const index = offerCardRefs.current.findIndex(
              (ref) => ref.current === cardElement,
            );
            if (index !== -1 && activeOfferIndex !== index) {
              setActiveOfferIndex(index);
            }
          }
        });
      };

      observerRef.current = new IntersectionObserver(callback, observerOptions);
      offerCardRefs.current.forEach((cardRef) => {
        if (cardRef.current) {
          observerRef.current?.observe(cardRef.current);
        }
      });

      currentScrollContainer.addEventListener('scroll', handleScroll, {
        passive: true,
      });
    }

    return () => {
      if (currentScrollContainer) {
        currentScrollContainer.removeEventListener('scroll', handleScroll);
      }
      observerRef.current?.disconnect();
    };
  }, [activeOfferIndex, shopItems]);

  const handleScroll = () => {
    // Empty for now
  };

  const handlePurchase = async (item: ShopItem) => {
    if (userPoints < item.price) {
      showNotification(
        'Du har inte tillräckligt med poäng för detta erbjudande',
        'error',
      );
      return;
    }

    setPurchasingItemId(item.id);

    try {
      console.log('🛒 [PURCHASE] Starting purchase:', {
        productId: item.id,
        price: item.price,
        userPoints,
      });

      const response = await purchaseProduct(item.id, item.price);

      console.log('🛒 [PURCHASE] Purchase successful:', response);

      // Show success message
      if (response.bct) {
        showNotification(
          `Erbjudande köpt! Din kod: ${response.bct}`,
          'success',
        );
      } else {
        showNotification('Erbjudande köpt framgångsrikt!', 'success');
      }

      // Refresh data without hard page reload
      if (onPurchaseSuccess) {
        console.log(
          '🛒 [PURCHASE] Calling onPurchaseSuccess callback to refresh user points...',
        );
        onPurchaseSuccess();
      }

      // Open redeem dialog to show code
      setRedeemProductId(item.id);
      setRedeemPurchaseResponse(response);
    } catch (error) {
      console.error('🛒 [PURCHASE] Purchase failed:', error);

      const errorMessage =
        error instanceof Error ? error.message : 'Köp misslyckades';
      showNotification(errorMessage, 'error');
    } finally {
      setPurchasingItemId(null);
    }
  };

  if (shopItems.length === 0) {
    return (
      <Typography sx={{ textAlign: 'center', py: 2 }}>
        Inga erbjudanden tillgängliga just nu.
      </Typography>
    );
  }

  return (
    <Box sx={{ my: 3, px: 2 }}>
      <Typography
        variant="h5"
        component="h2"
        gutterBottom
        sx={{ fontWeight: 'bold' }}
      >
        Mina erbjudanden
      </Typography>

      <Box
        ref={scrollContainerRef}
        sx={{
          display: 'flex',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          gap: 2,
          py: 1,
          '&::-webkit-scrollbar': {
            display: 'none',
          },
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
      >
        {shopItems.map((item, index) => (
          <Card
            key={item.id}
            ref={offerCardRefs.current[index]}
            sx={{
              minWidth: { xs: 'calc(100vw - 48px)', sm: 346 },
              width: { xs: 'calc(100vw - 48px)', sm: 346 },
              maxWidth: { xs: 'calc(100vw - 48px)', sm: 346 },
              scrollSnapAlign: 'start',
              borderRadius: '16px',
              flexShrink: 0,
            }}
          >
            <CardMedia
              component="img"
              height="200"
              image={item.imageUrl}
              alt={item.altText}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (target.src !== '/images/erbjudande.png') {
                  target.src = '/images/erbjudande.png';
                }
              }}
            />
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                {item.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {item.description}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mt: 1.5,
                  mb: 0.5,
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                    bgcolor: 'lightgray',
                    height: 5,
                    borderRadius: '3px',
                    mr: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: `${Math.min((userPoints / item.price) * 100, 100)}%`,
                      bgcolor: primaryPurple,
                      height: 5,
                      borderRadius: '3px',
                    }}
                  />
                </Box>
                <Box
                  component="img"
                  src="/images/star.png"
                  alt="Star icon"
                  sx={{ width: 16, height: 16, mr: 0.5 }}
                />
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}
                >
                  {userPoints}/{item.price}
                </Typography>
              </Box>
            </CardContent>
            <Box sx={{ p: 2, pt: 0 }}>
              <PurpleStyledButton
                sx={{ mt: 2 }}
                endIcon={
                  purchasingItemId === item.id ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <ArrowForwardIcon />
                  )
                }
                onClick={() => handlePurchase(item)}
                disabled={
                  userPoints < item.price || purchasingItemId === item.id
                }
              >
                {purchasingItemId === item.id
                  ? 'Köper...'
                  : 'Använd erbjudande'}
              </PurpleStyledButton>
            </Box>
          </Card>
        ))}
      </Box>
      <OfferRedeemDialog
        open={Boolean(redeemProductId)}
        onClose={() => {
          setRedeemProductId(null);
          setRedeemPurchaseResponse(null);
        }}
        fullProductId={redeemProductId || ''}
        purchaseResponse={redeemPurchaseResponse || undefined}
      />
    </Box>
  );
};
