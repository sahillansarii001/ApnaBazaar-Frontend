import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export type CheckoutPaymentMethod = 'UPI' | 'Card' | 'COD';

const PAYMENT_METHOD_OPTIONS: { method: CheckoutPaymentMethod; label: string }[] = [
  { method: 'UPI', label: 'UPI (GPay / PhonePe)' },
  { method: 'Card', label: 'Debit / Credit Card' },
  { method: 'COD', label: 'Cash on Delivery' },
];

interface PendingRazorpaySession {
  orderId: string;
  orderNumber: string;
  checkoutUrl: string;
}

interface CheckoutPaymentSheetProps {
  visible: boolean;
  buildingName: string;
  flatDetail: string;
  finalTotal: number;
  selectedPaymentMethod: CheckoutPaymentMethod;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  pendingRazorpay?: PendingRazorpaySession | null;
  onSelectPaymentMethod: (method: CheckoutPaymentMethod) => void;
  onConfirmCheckout: () => void;
  onOpenRazorpayUrl?: () => void;
  onVerifyRazorpayStatus?: () => void;
  onCancelPendingOrder?: () => void;
  onClose: () => void;
}

export function CheckoutPaymentSheet({
  visible,
  buildingName,
  flatDetail,
  finalTotal,
  selectedPaymentMethod,
  isSubmitting = false,
  errorMessage = null,
  pendingRazorpay = null,
  onSelectPaymentMethod,
  onConfirmCheckout,
  onOpenRazorpayUrl,
  onVerifyRazorpayStatus,
  onCancelPendingOrder,
  onClose,
}: CheckoutPaymentSheetProps) {
  return (
    <BottomSheetModal
      visible={visible}
      title={pendingRazorpay ? `Complete Payment • ${pendingRazorpay.orderNumber}` : 'Confirm Combined Checkout'}
      subtitle={`Delivering to ${buildingName} • ${flatDetail}`}
      onClose={onClose}
    >
      {pendingRazorpay ? (
        <View style={styles.pendingBox}>
          <Text style={[typography.bodyMd, styles.onSurfaceText]}>
            Your order is reserved as Pending Payment. Finish the Razorpay Test payment in the browser window to send it to the shop.
          </Text>

          {errorMessage ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
          ) : null}

          <ActionButton
            label="Open Razorpay Checkout"
            icon="open_in_new"
            onPress={() => onOpenRazorpayUrl?.()}
          />
          <ActionButton
            label="I Completed Payment • Check Status"
            variant="soft"
            loading={isSubmitting}
            onPress={() => onVerifyRazorpayStatus?.()}
          />
          <ActionButton
            label="Cancel Pending Order"
            variant="destructive"
            compact
            loading={isSubmitting}
            onPress={() => onCancelPendingOrder?.()}
          />
        </View>
      ) : (
        <>
          <View style={styles.paymentMethods}>
            {PAYMENT_METHOD_OPTIONS.map((paymentOption) => {
              const isSelected = selectedPaymentMethod === paymentOption.method;
              return (
                <Pressable
                  key={paymentOption.method}
                  onPress={() => onSelectPaymentMethod(paymentOption.method)}
                  style={[styles.paymentOption, isSelected && styles.paymentOptionActive]}
                >
                  <Text
                    style={[
                      typography.labelLg,
                      { color: isSelected ? palette.primary : palette.onSurface },
                    ]}
                  >
                    {paymentOption.label}
                  </Text>
                  {isSelected ? <StatusBadge label="Selected" tone="soft" /> : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.confirmRow}>
            <Text style={[typography.titleMd, styles.onSurfaceText]}>Payable Total</Text>
            <Text style={[typography.headlineMd, typography.tabular, styles.primaryText]}>
              {formatRupees(finalTotal)}
            </Text>
          </View>

          {errorMessage ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
          ) : null}

          <ActionButton
            label={`Place Order • ${formatRupees(finalTotal)}`}
            loading={isSubmitting}
            onPress={onConfirmCheckout}
          />
        </>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  pendingBox: {
    gap: spacing.gutterSm,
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
  onSurfaceText: {
    color: palette.onSurface,
  },
  primaryText: {
    color: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
});
