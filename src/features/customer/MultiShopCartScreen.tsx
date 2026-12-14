import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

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
  const getGroupedCart = useCustomerStore((state) => state.getGroupedCart);
  const getBillSummary = useCustomerStore((state) => state.getBillSummary);

  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<CheckoutPaymentMethod>('UPI');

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
      await checkoutMultiShopCart(selectedPaymentMethod);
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

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Multi-Shop Cart"
        subtitle={
          cartItems.length > 0
            ? `${billSummary.shopCount} local shops • ${billSummary.totalItemsCount} items`
            : 'No items in cart'
        }
        onBack={() => router.back()}
        rightSlot={<StatusBadge label="1 Checkout" tone="soft" />}
      />

      <ScrollView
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
      </ScrollView>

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
        visible={isCheckoutOpen || shouldResumeCheckout}
        buildingName={selectedAddress.buildingName}
        flatDetail={selectedAddress.flatDetail}
        finalTotal={billSummary.finalTotal}
        selectedPaymentMethod={selectedPaymentMethod}
        isSubmitting={isSubmittingCheckout}
        errorMessage={checkoutError}
        onSelectPaymentMethod={setSelectedPaymentMethod}
        onConfirmCheckout={() => {
          void handleConfirmCheckout();
        }}
        onClose={() => {
          clearPendingAuthAction();
          setCheckoutError(null);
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
