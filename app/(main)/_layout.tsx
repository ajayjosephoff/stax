import { RootState } from '@/redux/store';
import { colors, font, fontSize, Images } from '@/themes';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';


// Icon definitions
const icons = {
  home: {
    active: Images.main.homeS,
    inactive: Images.main.home,
  },
  discover: {
    active: Images.main.discoverS,
    inactive: Images.main.discover,
  },
  create: Images.main.create,
  alerts: {
    active: Images.main.alertS,
    inactive: Images.main.alert,
  },
  profile: {
    active: Images.main.profilesS,
    inactive: Images.main.profiles,
  },
};

// ✅ Animated Tab Item Component
function TabItem({ routeName, label, isFocused, iconSource, onPress }) {
  const hasUnread = useSelector((state: RootState) => state.notification.hasUnread);
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isFocused ? 1.05 : 0.9,
      useNativeDriver: true,
      friction: 5,
      tension: 10,
    }).start();
  }, [isFocused]);

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ flex: 1, alignItems: 'center', width: 69 }}
      activeOpacity={0.8}>
      <Animated.View
        style={{
          transform: [{ scale }],
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Image
          source={iconSource}
          style={{
            width: routeName === 'create' ? 32 : 24,
            height: routeName === 'create' ? 32 : 24,
            marginTop: routeName === 'create' ? -4 : 0,
          }}
          resizeMode="contain"
        />
      </Animated.View>

      <Text
        style={{
          fontFamily: font.medium,
          fontSize: fontSize.small,
          color: isFocused ? colors.secondaryy : colors.tabBarGray,
          marginTop: 2,
        }}>
        {label}
      </Text>

      {routeName === 'alerts' && hasUnread && (
        <View
          style={{
            position: 'absolute',
            top: 2,
            right: 28,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: 'red',
          }}
        />
      )}
    </TouchableOpacity>
  );
}

// ✅ Custom Tab Bar with smooth slide animation
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const focusedRouteName = state.routes[state.index].name;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: focusedRouteName === 'create/index' ? 100 : 0, // move out of view
      duration: 220,
      useNativeDriver: true,
      isInteraction: true,
    }).start();
  }, [focusedRouteName]);

  return (
    <Animated.View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        transform: [{ translateY }],
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
      }}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const routeName = route.name.split('/')[0];

        const label: string = (() => {
          if (typeof options.tabBarLabel === 'string') return options.tabBarLabel;
          if (typeof options.title === 'string') return options.title;
          return routeName.charAt(0).toUpperCase() + routeName.slice(1);
        })();

        const isFocused = state.index === index;

        let iconSource;
        switch (routeName) {
          case 'index':
            iconSource = isFocused ? icons.home.active : icons.home.inactive;
            break;
          case 'discover':
            iconSource = isFocused ? icons.discover.active : icons.discover.inactive;
            break;
          case 'create':
            iconSource = icons.create;
            break;
          case 'alerts':
            iconSource = isFocused ? icons.alerts.active : icons.alerts.inactive;
            break;
          case 'profile':
            iconSource = isFocused ? icons.profile.active : icons.profile.inactive;
            break;
        }

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabItem
            key={route.key}
            routeName={routeName}
            label={label}
            isFocused={isFocused}
            iconSource={iconSource}
            onPress={onPress}
          />
        );
      })}
    </Animated.View>
  );
}

// ✅ Main Tabs Layout
export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarHideOnKeyboard: true,
        lazy: true,
        freezeOnBlur: true,
      }}
      tabBar={props => <CustomTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ tabBarLabel: 'Home' }} />
      <Tabs.Screen name="discover/index" options={{ tabBarLabel: 'Discover' }} />
      <Tabs.Screen name="create/index" options={{ tabBarLabel: 'Create' }} />
      <Tabs.Screen name="alerts/index" options={{ tabBarLabel: 'Alerts' }} />
      <Tabs.Screen name="profile/index" options={{ tabBarLabel: 'Profile' }} />
    </Tabs>
  );
}
