import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '@/theme';
import { Glyph, IconName } from '@/components';
import { SupervisorTabsParamList } from './types';
import { SupervisorHomeScreen } from '@/screens/supervisor/SupervisorHomeScreen';
import { PlanningScreen } from '@/screens/supervisor/PlanningScreen';
import { FleetScreen } from '@/screens/supervisor/FleetScreen';
import { ReportsScreen } from '@/screens/supervisor/ReportsScreen';

const Tab = createBottomTabNavigator<SupervisorTabsParamList>();

const ICONS: Record<keyof SupervisorTabsParamList, IconName> = {
  Tableau: 'grid',
  Planning: 'calendar',
  Flotte: 'truck',
  Rapports: 'trend',
};

export function SupervisorTabs() {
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
      <Tab.Screen name="Tableau" component={SupervisorHomeScreen} />
      <Tab.Screen name="Planning" component={PlanningScreen} />
      <Tab.Screen name="Flotte" component={FleetScreen} />
      <Tab.Screen name="Rapports" component={ReportsScreen} />
    </Tab.Navigator>
  );
}
