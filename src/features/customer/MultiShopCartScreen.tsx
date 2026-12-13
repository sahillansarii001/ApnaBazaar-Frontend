import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { EmptyState } from '@/components/EmptyState';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function MultiShopCartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const incrementCartItem = useCustomerStore((state) => state.incrementCartItem);
  const decrementCartItem = useCustomerStore((state) => state.decrementCartItem);
  const checkoutMultiShopCart = useCustomerStore((state) => state.checkoutMultiShopCart);
  const getGroupedCart = useCustomerStore((state) => state.getGroupedCart);
  const getBillSummary = useCustomerStore((state) => state.getBillSummary);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  const shopGroups = getGroupedCart();
  const summary = getBillSummary();

  const handleConfirmOrder = () => {
    checkoutMultiShopCart(paymentMethod);
    setCheckoutOpen(false);
    router.replace('/(customer)/orders');
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Multi-Shop Cart"
        subtitle={
          cartItems.length > 0
            ? `${summary.shopCount} local shops • ${summary.totalItemsCount} items`
            : 'No items in cart'
        }
        onBack={() => router.back()}
        rightSlot={<StatusBadge label="1 Checkout" tone="soft" />}
      />

      <ScrollView
        style={styles.scroll}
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
            {shopGroups.map((group, groupIndex) => {
              const shopSubtotal = group.items.reduce(
                (acc, item) => acc + item.unitPrice * item.quantity,
                0
              );

              return (
                <View key={group.shopId} style={styles.shopCard}>
                  <View style={styles.shopHeader}>
                    <View style={styles.shopHeaderLeft}>
                      <AppIcon name="storefront" size={18} color={palette.primary} />
                      <Text style={[typography.labelLg, styles.onSurfaceText]}>
                        Shop {groupIndex + 1} – {group.shopName}
                      </Text>
                    </View>
                    <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
                      {group.distanceKm} km • {group.packageLabel}
                    </Text>
                  </View>

                  <View style={styles.itemsBody}>
                    {group.items.map((item, idx) => (
                      <View
                        key={item.id}
                        style={[
                          styles.itemRow,
                          idx > 0 && styles.itemDivider,
                        ]}
                      >
                        <View style={styles.itemLeft}>
                          {item.imageKey ? (
                            <Image
                              source={stitchImages[item.imageKey]}
                              style={styles.itemImg}
                              contentFit="cover"
                            />
                          ) : (
                            <View style={styles.itemIconFallback}>
                              <AppIcon
                                name={item.fallbackIcon ?? 'grocery'}
                                size={22}
                                color={palette.primary}
                              />
                            </View>
                          )}
                          <View style={styles.itemMeta}>
                            <View style={styles.itemTitleRow}>
                              <Text
                                style={[typography.labelLg, styles.onSurfaceText]}
                                numberOfLines={1}
                              >
                                {item.name}
                              </Text>
                              {item.isGroupDeal ? (
                                <StatusBadge label="Group" tone="primary" />
                              ) : null}
                            </View>
                            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                              {item.unitDetail}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.itemRight}>
                          <QuantityStepper
                            size="compact"
                            valueText={String(item.quantity)}
                            onDecrement={() => decrementCartItem(item.id)}
                            onIncrement={() => incrementCartItem(item.id)}
                          />
                          <Text style={[typography.labelLg, typography.tabular, styles.lineTotal]}>
                            {formatRupees(item.unitPrice * item.quantity)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.shopFooter}>
                    <Text style={[typography.bodySm, styles.mutedText]}>
                      {group.shopName.replace(' Store', '')} Subtotal
                    </Text>
                    <Text style={[typography.labelLg, typography.tabular, styles.onSurfaceText]}>
                      {formatRupees(shopSubtotal)}
                    </Text>
                  </View>
                </View>
              );
            })}

            {/* Bill Summary */}
            <View style={styles.billCard}>
              <Text style={[typography.titleMd, styles.onSurfaceText]}>Bill Summary</Text>
              <View style={styles.billRow}>
                <Text style={[typography.bodyMd, styles.mutedText]}>
                  Overall Subtotal ({summary.shopCount} shops)
                </Text>
                <Text style={[typography.bodyMd, typography.tabular, styles.onSurfaceText]}>
                  {formatRupees(summary.regularSubtotal)}
                </Text>
              </View>
              <View style={styles.billRow}>
                <Text style={[typography.bodyMd, styles.primaryText]}>
                  Group Discount Savings
                </Text>
                <Text style={[typography.labelLg, typography.tabular, styles.primaryText]}>
                  {summary.groupSavings > 0 ? `−${formatRupees(summary.groupSavings)}` : '₹0'}
                </Text>
              </View>
              <View style={styles.billRow}>
                <Text style={[typography.bodyMd, styles.mutedText]}>Building Delivery Fee</Text>
                <Text style={[typography.bodyMd, typography.tabular, styles.onSurfaceText]}>
                  {formatRupees(summary.deliveryFee)}
                </Text>
              </View>
              <View style={styles.billTotalRow}>
                <Text style={[typography.titleMd, styles.onSurfaceText]}>Final Total</Text>
                <Text style={[typography.titleLg, typography.tabular, styles.onSurfaceText]}>
                  {formatRupees(summary.finalTotal)}
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.mutedText]}>
                Each shop fulfils its own portion in separate sealed packages. You receive one combined checkout &amp; individual shop invoices.
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* Sticky Checkout Bar */}
      {cartItems.length > 0 ? (
        <View
          style={[
            styles.stickyFooter,
            { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
          ]}
        >
          <View>
            <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
              Saved {formatRupees(summary.groupSavings)} via Group Deal
            </Text>
            <Text style={[typography.titleLg, typography.tabular, styles.onSurfaceText]}>
              {formatRupees(summary.finalTotal)}
            </Text>
          </View>
          <ActionButton
            label="Proceed to Checkout"
            icon="arrow_forward"
            onPress={() => setCheckoutOpen(true)}
            style={styles.checkoutBtn}
          />
        </View>
      ) : null}

      <BottomSheetModal
        visible={checkoutOpen}
        title="Confirm Combined Checkout"
        subtitle={`Delivering to ${selectedAddress.buildingName} • ${selectedAddress.flatDetail}`}
        onClose={() => setCheckoutOpen(false)}
      >
        <View style={styles.paymentMethods}>
          {(['UPI', 'Card', 'COD'] as const).map((method) => {
            const active = paymentMethod === method;
            return (
              <Pressable
                key={method}
                onPress={() => setPaymentMethod(method)}
                style={[styles.paymentOption, active && styles.paymentOptionActive]}
              >
                <Text
                  style={[
                    typography.labelLg,
                    { color: active ? palette.primary : palette.onSurface },
                  ]}
                >
                  {method === 'UPI'
                    ? 'UPI (GPay / PhonePe)'
                    : method === 'Card'
                      ? 'Debit / Credit Card'
                      : 'Cash on Delivery'}
                </Text>
                {active ? <StatusBadge label="Selected" tone="soft" /> : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.confirmRow}>
          <Text style={[typography.titleMd, styles.onSurfaceText]}>Payable Total</Text>
          <Text style={[typography.headlineMd, typography.tabular, styles.primaryText]}>
            {formatRupees(summary.finalTotal)}
          </Text>
        </View>

        <ActionButton
          label={`Place Order • ${formatRupees(summary.finalTotal)}`}
          onPress={handleConfirmOrder}
        />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  shopCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...cardElevation,
  },
  shopHeader: {
    backgroundColor: palette.surfaceContainerLow,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
  },
  itemsBody: {
    paddingHorizontal: spacing.gutterMd,
  },
  itemRow: {
    paddingVertical: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  itemImg: {
    width: 48,
    height: 48,
    borderRadius: radii.default,
  },
  itemIconFallback: {
    width: 48,
    height: 48,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  lineTotal: {
    color: palette.onSurface,
    minWidth: 44,
    textAlign: 'right',
  },
  shopFooter: {
    backgroundColor: palette.surfaceContainerLow,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billTotalRow: {
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  stickyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  checkoutBtn: {
    flex: 1,
  },
  paymentMethods: {
    gap: spacing.gutterSm,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderRadius: radii.md,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  paymentOptionActive: {
    borderColor: palette.primary,
    backgroundColor: palette.surfaceContainerLow,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
});
