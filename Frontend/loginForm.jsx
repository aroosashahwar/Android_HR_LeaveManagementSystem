import React, { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const LoginForm = () => {
  const navigation = useNavigation();
  const [loginInfo, setLoginInfo] = useState({
    email: '',
    password: ''
  });
  const [errorMessage, setErrorMessage] = useState('');

  // Handle login change
  const handleLoginChange = (name, value) => {
    setLoginInfo({
      ...loginInfo,
      [name]: value
    });
  };

  const handleLoginSubmit = async () => {
    try {
      const response = await fetch('http://10.62.48.82:3000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginInfo)
      });
      //const data = await response.json();
      if (response.ok) {
        // Save token and userId in AsyncStorage
        const data = await response.json();

        if (data.token && data.userId) {
          await AsyncStorage.setItem('token', data.token);
          await AsyncStorage.setItem('userId', data.userId);
          navigateToDashboard(data.role);
        } else {
          console.warn('Received null or undefined token/userId');
        }

        //await AsyncStorage.setItem('token', data.token);
        //await AsyncStorage.setItem('userId', data.userId);
        navigateToDashboard(data.role);
      } else {
        setErrorMessage('Invalid credentials');
      }
    } catch (error) {
      console.error('Error:', error.message);
      setErrorMessage('An error occurred');
    }
  };

  const navigateToDashboard = (role) => {
    switch (role) {
      case 'student':
        navigation.navigate('StudentDashboard');
        break;
      case 'teacher':
        navigation.navigate('TeacherDashboard');
        break;
      case 'admin':
        navigation.navigate('AdminDashboard');
        break;
      default:
        navigation.navigate('Home');
        break;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In To Edufy</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={loginInfo.email}
        onChangeText={(text) => handleLoginChange('email', text)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={loginInfo.password}
        onChangeText={(text) => handleLoginChange('password', text)}
        secureTextEntry
      />
      {errorMessage ? <Text style={styles.errorMessage}>{errorMessage}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleLoginSubmit}>
        <Text style={styles.buttonText}>SIGN IN</Text>
      </TouchableOpacity>
      <Text style={styles.forgot} onPress={() => navigation.navigate('ResetPassword')}>
        Forgot password?
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    backgroundColor: '#DEF2F1',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: '#3AAFA9',
    borderWidth: 1.5,
    marginBottom: 20,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  button: {
    backgroundColor: '#3AAFA9',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 18,
  },
  errorMessage: {
    color: 'red',
    marginBottom: 12,
    textAlign: 'center',
  },
  forgot: {
    color: '#3AAFA9',
    fontSize: 18,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default LoginForm;
