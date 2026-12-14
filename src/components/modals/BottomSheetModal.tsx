import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { MAX_MOBILE_FRAME_WIDTH, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export interface SheetDetailRowItem {
  label: string;
  value: string;
  tabular?: boolean;
  tone?: 'default' | 'primary';
}

export function SheetDetailCard({ rows }: { rows: SheetDetailRowItem[] }) {
  return (
    <View style={styles.detailCard}>
      {rows.map((row) => (
        <View key={row.label} style={styles.detailRow}>
          <Text style={[typography.bodySm, styles.detailLabel]}>{row.label}</Text>
          <Text
            style={[
              typography.labelMd,
              row.tabular && typography.tabular,
              styles.detailValue,
              row.tone === 'primary' && styles.detailValuePrimary,
            ]}
          >
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

interface BottomSheetModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const showSubscription = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const effectiveKeyboardHeight =
    visible && Platform.OS === 'android' ? keyboardHeight : 0;
  const maxSheetHeight = Math.max(
    220,
    Math.round((windowHeight - effectiveKeyboardHeight) * 0.85)
  );
  const sheetBottomPadding =
    effectiveKeyboardHeight > 0
      ? spacing.gutterMd
      : Math.max(insets.bottom, spacing.gutterMd) + spacing.gutterMd;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.backdrop,
          effectiveKeyboardHeight > 0 && { paddingBottom: effectiveKeyboardHeight },
        ]}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetOuter}
        >
          <View
            style={[
              styles.sheetContainer,
              {
                maxHeight: maxSheetHeight,
                paddingBottom: sheetBottomPadding,
              },
            ]}
          >
            <View style={styles.dragHandle} />
            <View style={styles.headerRow}>
              <View style={styles.titleBlock}>
                <Text style={[typography.titleLg, styles.titleText]}>{title}</Text>
                {subtitle ? (
                  <Text style={[typography.bodySm, styles.subtitleText]}>{subtitle}</Text>
                ) : null}
              </View>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
                style={styles.closeButton}
              >
                <AppIcon name="close" size={20} color={palette.onSurfaceVariant} />
              </Pressable>
            </View>
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetContent}
            >
              {children}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 40, 32, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  dismissArea: {
    flex: 1,
    width: '100%',
  },
  sheetOuter: {
    width: '100%',
    maxWidth: MAX_MOBILE_FRAME_WIDTH,
  },
  sheetContainer: {
    backgroundColor: palette.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderTopWidth: 1,
    borderColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: palette.outlineVariant,
    alignSelf: 'center',
    marginBottom: spacing.gutterMd,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    marginBottom: spacing.gutterMd,
  },
  titleBlock: {
    flex: 1,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetContent: {
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterSm,
  },
  detailCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  detailLabel: {
    color: palette.onSurfaceVariant,
    flexShrink: 0,
  },
  detailValue: {
    color: palette.onSurface,
    textAlign: 'right',
    flex: 1,
  },
  detailValuePrimary: {
    color: palette.primary,
  },
});
