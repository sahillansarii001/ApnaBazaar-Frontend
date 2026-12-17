import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { RefreshControl, ScrollView, type ScrollViewProps } from 'react-native';
import { palette, spacing } from '@/theme/tokens';

interface RefreshableScrollViewProps extends ScrollViewProps {
  refreshing?: boolean;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export function RefreshableScrollView({
  refreshing,
  onRefresh,
  isLoading,
  children,
  ...rest
}: RefreshableScrollViewProps) {
  return (
    <ScrollView
      {...rest}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={palette.primary}
            colors={[palette.primary]}
            progressBackgroundColor={palette.surface}
          />
        ) : undefined
      }
    >
      {isLoading ? (
        <View
          style={{
            paddingVertical: spacing.gutterMd,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator color={palette.primary} />
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}
