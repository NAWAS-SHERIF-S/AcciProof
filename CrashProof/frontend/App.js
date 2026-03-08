import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Screens
import MonitorScreen from './src/screens/MonitorScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  const [userId, setUserId] = React.useState(null);

  React.useEffect(() => {
    // Check if user is already logged in
    const checkLogin = async () => {
      const storedId = await AsyncStorage.getItem('@userId');
      if (storedId) setUserId(parseInt(storedId));
    };
    checkLogin();
  }, []);

  // Save session when userId changes
  React.useEffect(() => {
    if (userId) {
      AsyncStorage.setItem('@userId', userId.toString());
    } else {
      AsyncStorage.removeItem('@userId');
    }
  }, [userId]);

  const handleLogout = () => {
    setUserId(null); // Triggers re-render to Auth Stack
  };
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer theme={DarkTheme}>
        {userId ? (
          // MAIN APP STACK
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName;
                if (route.name === 'Monitor') iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
                else if (route.name === 'History') iconName = focused ? 'time' : 'time-outline';
                else if (route.name === 'Contacts') iconName = focused ? 'people' : 'people-outline';
                return <Ionicons name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#3b82f6', // Bright Blue
              tabBarInactiveTintColor: '#6b7280',
              tabBarStyle: {
                backgroundColor: '#1f2937',
                borderTopWidth: 0,
                elevation: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.1,
                shadowRadius: 10,
                height: 60,
                paddingBottom: 10,
                paddingTop: 10
              },
              headerStyle: { backgroundColor: '#111827', shadowColor: 'transparent', elevation: 0 },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            })}
          >
            <Tab.Screen
              name="Monitor"
              options={{ title: 'AcciProof Monitor' }}
            >
              {props => <MonitorScreen {...props} userId={userId} onLogout={handleLogout} />}
            </Tab.Screen>
            <Tab.Screen
              name="History"
              options={{ title: 'Incident History' }}
            >
              {props => <HistoryScreen {...props} userId={userId} />}
            </Tab.Screen>
            <Tab.Screen
              name="Contacts"
              component={ContactsScreen}
              options={{ title: 'Emergency Contacts' }}
            />
          </Tab.Navigator>
        ) : (
          // AUTHENTICATION STACK
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} setUserId={setUserId} />}
            </Stack.Screen>
            <Stack.Screen name="Register">
              {props => <RegisterScreen {...props} setUserId={setUserId} />}
            </Stack.Screen>
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
