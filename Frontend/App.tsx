import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import RegistrationForm from './components/signupForm';
import LoginForm from './components/loginForm';
import ResetPassword from './components/resetPassword';
import ConfirmPassword from './components/confirmPassword';

const Stack = createStackNavigator();

function App() {

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName= "LoginPage">

        <Stack.Screen name="Registration" component={RegistrationForm} options={{
          title: 'Registration',
          headerStyle: {
            backgroundColor: '#3AAFA9',
          },
          headerTintColor: '#fff',
        }} />

        <Stack.Screen name="LoginPage" component={LoginForm} options={{
          title: 'Login Page',
          headerStyle: {
            backgroundColor: '#3AAFA9',
          },
          headerTintColor: '#fff',
        }} />

        <Stack.Screen name="ResetPassword" component={ResetPassword} options={{
          title: 'Reset Password',
          headerStyle: {
            backgroundColor: '#3AAFA9',
          },
          headerTintColor: '#fff',
        }}
        />

        <Stack.Screen name="ConfirmPassword" component={ConfirmPassword} options={{ 
          title: 'Confirm Password',
          headerStyle: {
            backgroundColor: '#3AAFA9',
          },
          headerTintColor: '#fff',
         }}
        />

        {/* Add your dashboard screens here */}
        {/* <Stack.Screen name="StudentDashboard" component={StudentDashboard} /> */}
        {/* <Stack.Screen name="TeacherDashboard" component={TeacherDashboard} /> */}
        {/* <Stack.Screen name="AdminDashboard" component={AdminDashboard} /> */}
        {/* <Stack.Screen name="Home" component={Home} /> */}
      </Stack.Navigator>
    </NavigationContainer>
  );
}



export default App;
