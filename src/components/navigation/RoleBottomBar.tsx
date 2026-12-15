import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { palette } from '@/theme/tokens';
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
  const visibleRouteNames = new Set(items.map((tabItem) => tabItem.routeName));
  const activeRoute = state.routes[state.index];

  if (activeRoute && !visibleRouteNames.has(activeRoute.name)) {
    return null;
  }

  return (
    <View
      style={[
        styles.bottomBar,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
    >
      {items.map((tabItem) => {
        const matchedIndex = state.routes.findIndex(
          (route) => route.name === tabItem.routeName
        );
        if (matchedIndex === -1) return null;
        const matchedRoute = state.routes[matchedIndex];
        const isFocused = state.index === matchedIndex;

        const handleTabPress = () => {
          const pressEvent = emitter.emit({
            type: 'tabPress',
            target: matchedRoute.key,
            canPreventDefault: true,
          });
          if (!isFocused && !pressEvent.defaultPrevented) {
            navigateToTab(matchedRoute.key);
          }
        };

        const tintColor = isFocused ? palette.primary : palette.onSurfaceVariant;

        return (
          <Pressable
            key={tabItem.routeName}
            onPress={handleTabPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={tabItem.label}
            style={styles.tabButton}
          >
            <AppIcon name={tabItem.icon} size={22} color={tintColor} filled={isFocused} />
            <Text style={[typography.labelSm, { color: tintColor }]} numberOfLines={1}>
              {tabItem.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingTop: 6,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 4,
  },
});
