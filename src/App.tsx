// // File: src/App.tsx

// import './services/firebaseInit'; // Luôn giữ dòng này

// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { SafeAreaProvider } from 'react-native-safe-area-context';

// // 👇 Import toàn bộ object "Auth" mà bạn đã export 👇
// import Auth from './contexts/AuthContext'; 
// import RootNavigator from './navigation/RootNavigator'; 

// const App: React.FC = () => {
//   return (
//     <SafeAreaProvider>
//       {/* 
//         Bây giờ chúng ta sẽ dùng Auth.Provider thay vì AuthProvider.
//         Đây chính là component Provider mà bạn đã định nghĩa.
//       */}
//       <Auth.Provider>
//         <NavigationContainer>
//           <RootNavigator />
//         </NavigationContainer>
//       </Auth.Provider>
//     </SafeAreaProvider>
//   );
// };

// export default App;


import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

import AuthProvider from './contexts/AuthContext';

import AppNavigator from './navigation/AppNavigator';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const AuthStack = createNativeStackNavigator();

// 🔐 Stack dành cho Login/Register
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  function onAuthStateChanged(user: FirebaseAuthTypes.User | null) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber;
  }, []);

  if (initializing) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider.Provider>
        <NavigationContainer>
          {user ? <AppNavigator /> : <AuthNavigator />}
        </NavigationContainer>
      </AuthProvider.Provider>
    </SafeAreaProvider>
  );
}
