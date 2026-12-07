import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from './src/theme';
import { LibProvider } from './src/store';
import { Footer } from './src/components';
import Home from './src/screens/Home';
import Search from './src/screens/Search';
import Library from './src/screens/Library';
import Detail from './src/screens/Detail';
import Watch from './src/screens/Watch';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const theme = { ...DefaultTheme, dark: true, colors: { ...DefaultTheme.colors, background: C.bg, card: C.bg, text: C.text, primary: C.pink, border: C.line } };
const icons = { Home: 'home', Search: 'search', Library: 'albums' };
const linking = { prefixes: ['pinkflix://'], config: { screens: { Detail: 'title/:type/:id', Watch: 'watch/:type/:id/:season?/:episode?', Tabs: { screens: { Home: 'home', Search: 'search', Library: 'library' } } } } };

function Tabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: C.pink, tabBarInactiveTintColor: C.muted,
      tabBarStyle: { backgroundColor: C.bg, borderTopColor: C.line },
      tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? icons[route.name] : `${icons[route.name]}-outline`} size={size} color={color} />,
    })}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Search" component={Search} />
      <Tab.Screen name="Library" component={Library} />
    </Tab.Navigator>
  );
}
function Shell() {
  const insets = useSafeAreaInsets();
  // The fixed footer owns the bottom inset, so navigators use 0 there.
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingBottom: insets.bottom }}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        <SafeAreaInsetsContext.Provider value={{ ...insets, bottom: 0 }}>
          <NavigationContainer theme={theme} linking={linking}>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: C.bg } }}>
              <Stack.Screen name="Tabs" component={Tabs} />
              <Stack.Screen name="Detail" component={Detail} />
              <Stack.Screen name="Watch" component={Watch} />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaInsetsContext.Provider>
      </View>
      <Footer />
    </View>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <LibProvider><Shell /></LibProvider>
    </SafeAreaProvider>
  );
}
