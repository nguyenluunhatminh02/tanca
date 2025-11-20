import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { WorkScreen } from '../screens/WorkScreen';
import { UserData } from '../types';

export type MainStackParamList = {
  Work: undefined;
};

const Stack = createStackNavigator<MainStackParamList>();

interface MainNavigatorProps {
  _userData: UserData | null;
  _onSignOut: () => void;
}

export const MainNavigator: React.FC<MainNavigatorProps> = ({
  _userData,
  _onSignOut,
}) => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#f5f5f5' },
      }}
      initialRouteName="Work"
    >
      <Stack.Screen name="Work">
        {() => (
          <WorkScreen
            onCheckIn={() => console.log('Check in pressed')}
            onMenuPress={(key: string) => console.log('Menu pressed:', key)}
            onReportIssue={() => console.log('Report issue pressed')}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};