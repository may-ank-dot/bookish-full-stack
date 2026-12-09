import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, AuthContext } from './src/context/AuthContext';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import BookDetailsScreen from './src/screens/BookDetailsScreen';
import SellBookScreen from './src/screens/SellBookScreen';
import MyListingsScreen from './src/screens/MyListingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function BrowseStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ExploreBooks" component={HomeScreen} options={{ title: 'Bookiss Local' }} />
      <Stack.Screen name="BookDetails" component={BookDetailsScreen} options={{ title: 'Book Details' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'book';
          if (route.name === 'Browse') iconName = 'search';
          else if (route.name === 'Sell Book') iconName = 'add-circle';
          else if (route.name === 'My Listings') iconName = 'list';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Browse" component={BrowseStack} options={{ headerShown: false }} />
      <Tab.Screen name="Sell Book" component={SellBookScreen} />
      <Tab.Screen name="My Listings" component={MyListingsScreen} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { userToken, isLoading } = useContext(AuthContext);
  if (isLoading) return null;

  return (
    <NavigationContainer>
      {userToken ? (
        <MainTabs />
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
