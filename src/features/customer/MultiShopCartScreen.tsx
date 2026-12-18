import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { CartBillSummaryCard } from '@/features/customer/components/CartBillSummaryCard';
import {
  type CheckoutPaymentMethod,
  CheckoutPaymentSheet,
} from '@/features/customer/components/CheckoutPaymentSheet';
import { DeliveryAddressSheet } from '@/features/customer/components/DeliveryAddressSheet';
import { VendorCartGroupCard } from '@/features/customer/components/VendorCartGroupCard';
import { customerService } from '@/services/customerService';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function MultiShopCartScreen() {
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const setDeliveryAddress = useSessionStore((state) => state.setDeliveryAddress);
  const pendingAuthAction = useSessionStore((state) => state.pendingAuthAction);
  const requestSignInForAction = useSessionStore((state) => state.requestSignInForAction);
  const clearPendingAuthAction = useSessionStore((state) => state.clearPendingAuthAction);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const isLoading = useCustomerStore((state) => state.isLoading);
  const incrementCartItem = useCustomerStore((state) => state.incrementCartItem);
  const decrementCartItem = useCustomerStore((state) => state.decrementCartItem);
  const checkoutMultiShopCart = useCustomerStore((state) => state.checkoutMultiShopCart);
  const finalizePaidOrderCheckout = useCustomerStore(
    (state) => state.finalizePaidOrderCheckout
  );
  const cancelPendingCheckoutOrder = useCustomerStore(
    (state) => state.cancelPendingCheckoutOrder
  );
  const getGroupedCart = useCustomerStore((state) => state.getGroupedCart);
  const getBillSummary = useCustomerStore((state) => state.getBillSummary);

  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<CheckoutPaymentMethod>('UPI');
  const [pendingRazorpay, setPendingRazorpay] = useState<{
    orderId: string;
    orderNumber: string;
    checkoutUrl: string;
  } | null>(null);

  const needsSavedAddressFirst =
    session?.role === 'customer' && !selectedAddress.hasSavedAddress;

  const shouldResumeAddressBeforeCheckout =
    needsSavedAddressFirst &&
    !isLoading &&
    cartItems.length > 0 &&
    pendingAuthAction?.redirectRoute === '/(customer)/cart' &&
    Boolean(pendingAuthAction?.autoOpenCheckout);

  const shouldResumeCheckout =
    session?.role === 'customer' &&
    selectedAddress.hasSavedAddress &&
    !isLoading &&
    cartItems.length > 0 &&
    pendingAuthAction?.redirectRoute === '/(customer)/cart' &&
    Boolean(pendingAuthAction?.autoOpenCheckout);

  const shopGroups = getGroupedCart();
  const billSummary = getBillSummary();

  const promptOrderSignIn = () => {
    requestSignInForAction({
      redirectRoute: '/(customer)/cart',
      reason: 'Sign in with your Apna बाजार account to proceed with your order.',
      autoOpenCheckout: true,
    });
    router.push('/(auth)/role-portal');
  };

  const handleProceedToCheckout = () => {
    if (!session) {
      promptOrderSignIn();
      return;
    }
    if (needsSavedAddressFirst) {
      setIsAddressSheetOpen(true);
      return;
    }
    setIsCheckoutOpen(true);
  };

  const openCheckoutPageUrl = useCallback(async (url: string) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    await Linking.openURL(url);
  }, []);

  const sessionToken = session?.token;

  const checkPendingRazorpayStatus = useCallback(
    async (silent = false) => {
      if (!pendingRazorpay || !sessionToken) return;
      if (!silent) {
        setIsSubmittingCheckout(true);
        setCheckoutError(null);
      }
      try {
        const status = await customerService.fetchOrderPaymentStatus(
          pendingRazorpay.orderId,
          sessionToken
        );
        if (status.paymentStatus === 'CAPTURED') {
          setPendingRazorpay(null);
          setIsCheckoutOpen(false);
          await finalizePaidOrderCheckout();
          router.replace('/(customer)/orders');
        } else if (!silent) {
          setCheckoutError(
            'Payment not completed yet. Finish checkout in Razorpay or cancel to retry.'
          );
        }
      } catch (error) {
        if (!silent) {
          setCheckoutError(
            error instanceof Error ? error.message : 'Unable to verify payment status.'
          );
        }
      } finally {
        if (!silent) {
          setIsSubmittingCheckout(false);
        }
      }
    },
    [pendingRazorpay, sessionToken, finalizePaidOrderCheckout, router]
  );

  useEffect(() => {
    if (!pendingRazorpay || !sessionToken) return;
    const pollInterval = setInterval(() => {
      void checkPendingRazorpayStatus(true);
    }, 2500);

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const handleMessage = (event: MessageEvent) => {
        if (
          event.data &&
          typeof event.data === 'object' &&
          (event.data as { type?: string }).type === 'APNA_BAZAAR_PAYMENT_VERIFIED'
        ) {
          void checkPendingRazorpayStatus(true);
        }
      };
      window.addEventListener('message', handleMessage);
      return () => {
        clearInterval(pollInterval);
        window.removeEventListener('message', handleMessage);
      };
    }

    return () => clearInterval(pollInterval);
  }, [pendingRazorpay, sessionToken, checkPendingRazorpayStatus]);

  const handleConfirmCheckout = async () => {
    if (!session) {
      setIsCheckoutOpen(false);
      promptOrderSignIn();
      return;
    }
    setCheckoutError(null);
    setIsSubmittingCheckout(true);
    try {
      clearPendingAuthAction();
      const outcome = await checkoutMultiShopCart(selectedPaymentMethod);
      if (outcome.requiresRazorpayPayment && outcome.checkoutUrl) {
        setPendingRazorpay({
          orderId: outcome.order.id,
          orderNumber: outcome.order.orderNumber,
          checkoutUrl: outcome.checkoutUrl,
        });
        await openCheckoutPageUrl(outcome.checkoutUrl);
        return;
      }
      setPendingRazorpay(null);
      setIsCheckoutOpen(false);
      router.replace('/(customer)/orders');
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : 'Unable to place order right now.'
      );
    } finally {
      setIsSubmittingCheckout(false);
    }
  };

  const handleCancelPendingOrder = async () => {
    if (!pendingRazorpay) return;
    setIsSubmittingCheckout(true);
    setCheckoutError(null);
    try {
      await cancelPendingCheckoutOrder(pendingRazorpay.orderId);
      setPendingRazorpay(null);
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : 'Unable to cancel pending order.'
      );
    } finally {
      setIsSubmittingCheckout(false);
    }
  };

  const { refreshing, onRefresh } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Multi-Shop Cart"
        subtitle={
          cartItems.length > 0
            ? `${billSummary.shopCount} local ${billSummary.shopCount === 1 ? 'shop' : 'shops'} • ${billSummary.totalItemsCount} ${billSummary.totalItemsCount === 1 ? 'item' : 'items'}`
            : 'No items in cart'
        }
        onBack={() => router.back()}
        rightSlot={<StatusBadge label="1 Checkout" tone="soft" />}
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {shopGroups.length === 0 ? (
          <EmptyState
            icon="shopping_bag"
            title="Your Multi-Shop Cart is empty"
            description="Add groceries from nearby shops or join a live Group Deal to unlock wholesale discounts."
            actionLabel="Browse Groceries"
            onActionPress={() => router.replace('/(customer)')}
          />
        ) : (
          <>
            {shopGroups.map((shopGroup, shopIndex) => (
              <VendorCartGroupCard
                key={shopGroup.shopId}
                shopGroup={shopGroup}
                shopIndex={shopIndex}
                onIncrementItem={incrementCartItem}
                onDecrementItem={decrementCartItem}
              />
            ))}
            <CartBillSummaryCard summary={billSummary} />
          </>
        )}
      </RefreshableScrollView>

      {cartItems.length > 0 ? (
        <StickyFooterBar>
          <View style={styles.summaryLeft}>
            <Text
              style={[typography.labelSm, typography.tabular, styles.primaryText]}
              numberOfLines={1}
            >
              Saved {formatRupees(billSummary.groupSavings)} via Group Deal
            </Text>
            <Text style={[typography.titleLg, typography.tabular, styles.onSurfaceText]}>
              {formatRupees(billSummary.finalTotal)}
            </Text>
          </View>
          <ActionButton
            label="Proceed to Checkout"
            icon="arrow_forward"
            onPress={handleProceedToCheckout}
            style={styles.checkoutButton}
          />
        </StickyFooterBar>
      ) : null}

      <DeliveryAddressSheet
        visible={isAddressSheetOpen || shouldResumeAddressBeforeCheckout}
        selectedBuildingName={selectedAddress.buildingName}
        initialMode="add"
        requireAddressPrompt
        onSelectAddress={setDeliveryAddress}
        onAddressConfirmed={() => {
          clearPendingAuthAction();
          setIsAddressSheetOpen(false);
          setIsCheckoutOpen(true);
        }}
        onClose={() => {
          clearPendingAuthAction();
          setIsAddressSheetOpen(false);
        }}
      />

      <CheckoutPaymentSheet
        visible={isCheckoutOpen || shouldResumeCheckout || Boolean(pendingRazorpay)}
        buildingName={selectedAddress.buildingName}
        flatDetail={selectedAddress.flatDetail}
        finalTotal={billSummary.finalTotal}
        selectedPaymentMethod={selectedPaymentMethod}
        isSubmitting={isSubmittingCheckout}
        errorMessage={checkoutError}
        pendingRazorpay={pendingRazorpay}
        onSelectPaymentMethod={setSelectedPaymentMethod}
        onConfirmCheckout={() => {
          void handleConfirmCheckout();
        }}
        onOpenRazorpayUrl={() => {
          if (pendingRazorpay) {
            void openCheckoutPageUrl(pendingRazorpay.checkoutUrl);
          }
        }}
        onVerifyRazorpayStatus={() => {
          void checkPendingRazorpayStatus(false);
        }}
        onCancelPendingOrder={() => {
          void handleCancelPendingOrder();
        }}
        onClose={() => {
          clearPendingAuthAction();
          setCheckoutError(null);
          setPendingRazorpay(null);
          setIsCheckoutOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  primaryText: {
    color: palette.primary,
  },
  summaryLeft: {
    flexShrink: 1,
    minWidth: 0,
  },
  checkoutButton: {
    flex: 1,
  },
});
