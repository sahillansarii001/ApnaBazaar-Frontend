import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/AppIcon';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export interface RoleTabItem {
  routeName: string;
  label: string;
  icon: string;
}

interface TabRouteEntry {
  key: string;
  name: string;
}

interface RoleBottomBarProps {
  state: {
    index: number;
    routes: TabRouteEntry[];
  };
  emitter: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented?: boolean };
  };
  navigateToTab: (routeKey: string) => void;
  items: RoleTabItem[];
}

export function RoleBottomBar({
  state,
  emitter,
  navigateToTab,
  items,
}: RoleBottomBarProps) {
  const insets = useSafeAreaInsets();
  const visibleRouteNames = new Set(items.map((item) => item.routeName));
  const currentRoute = state.routes[state.index];

  if (currentRoute && !visibleRouteNames.has(currentRoute.name)) {
    return null;
  }

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
    >
      {items.map((item) => {
        const routeIndex = state.routes.findIndex((r) => r.name === item.routeName);
        if (routeIndex === -1) return null;
        const route = state.routes[routeIndex];
        const isFocused = state.index === routeIndex;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const color = isFocused ? palette.primary : palette.onSurfaceVariant;

        return (
          <Pressable
            key={item.routeName}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={item.label}
            style={styles.tabBtn}
          >
            <AppIcon name={item.icon} size={22} color={color} filled={isFocused} />
            <Text style={[typography.labelSm, { color }]} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.gutterSm,
    paddingTop: 6,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
});
