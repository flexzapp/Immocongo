import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '@/theme';
import { Glyph, IconName } from '@/components';
import { DriverTabsParamList } from './types';
import { DriverHomeScreen } from '@/screens/driver/DriverHomeScreen';
import { CoursesListScreen } from '@/screens/driver/CoursesListScreen';
import { HistoryScreen } from '@/screens/driver/HistoryScreen';
import { AccountScreen } from '@/screens/driver/AccountScreen';

const Tab = createBottomTabNavigator<DriverTabsParamList>();

const ICONS: Record<keyof DriverTabsParamList, IconName> = {
  Accueil: 'home',
  Prestations: 'list',
  Historique: 'history',
  Compte: 'user',
};

export function DriverTabs() {
  const { colors, fonts } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 64, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: fonts.head, fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, focused }) => (
          <Glyph name={ICONS[route.name]} size={21} color={color} strokeWidth={focused ? 2.2 : 1.9} />
        ),
      })}
    >
      <Tab.Screen name="Accueil" component={DriverHomeScreen} />
      <Tab.Screen name="Prestations" component={CoursesListScreen} />
      <Tab.Screen name="Historique" component={HistoryScreen} />
      <Tab.Screen name="Compte" component={AccountScreen} />
    </Tab.Navigator>
  );
}
