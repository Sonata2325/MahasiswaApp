/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

import Login from './screens/Login';
import Register from './screens/Register';
import Home from './screens/Home';

type AuthContextType = {
  user: FirebaseAuthTypes.User | null;
};

const AuthContext = createContext<AuthContextType>({ user: null });

export const useAuth = () => useContext(AuthContext);

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(u => {
      setUser(u);
      if (initializing) setInitializing(false);
    });
    return subscriber; // unsubscribe
  }, [initializing]);

  if (initializing) return null;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AuthContext.Provider value={{ user }}>
        <View style={styles.container}>
          {!user ? (
            showRegister ? (
              <Register onShowLogin={() => setShowRegister(false)} />
            ) : (
              <Login onShowRegister={() => setShowRegister(true)} />
            )
          ) : (
            <Home />
          )}
        </View>
      </AuthContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default App;
