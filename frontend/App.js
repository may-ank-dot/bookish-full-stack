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
import StoresScreen from './src/screens/StoresScreen';
import StoreCatalogScreen from './src/screens/StoreCatalogScreen';
import SellBookScreen from './src/screens/SellBookScreen';
import MyListingsScreen from './src/screens/MyListingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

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

function StoresStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="LocalStores" component={StoresScreen} options={{ title: 'Local Bookstores' }} />
      <Stack.Screen name="StoreCatalog" component={StoreCatalogScreen} options={{ title: 'Store Catalog' }} />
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
          else if (route.name === 'Bookstores') iconName = 'storefront';
          else if (route.name === 'Sell Book') iconName = 'add-circle';
          else if (route.name === 'Activity') iconName = 'list';
          else if (route.name === 'Profile') iconName = 'person';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Browse" component={BrowseStack} options={{ headerShown: false }} />
      <Tab.Screen name="Bookstores" component={StoresStack} options={{ headerShown: false }} />
      <Tab.Screen name="Sell Book" component={SellBookScreen} />
      <Tab.Screen name="Activity" component={MyListingsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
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
