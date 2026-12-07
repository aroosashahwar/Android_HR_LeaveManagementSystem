import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const RegistrationForm = () => {
  const navigation = useNavigation();

  const [registered, setRegistered] = useState({
    username: '',
    email: '',
    password: '',
    role: '',
    university: ''
  });

  const handleChange = (name, value) => {
    setRegistered({
      ...registered,
      [name]: value
    });
  };

  const handleRegisterSubmit = async () => {
    try {
      const response = await fetch('http://10.62.48.82:3000/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(registered)
      });

      if (!response.ok) {
        throw new Error('Failed to register user');
      }

      const data = await response.json();
      navigateToDashboard(data.role);
      
    } catch (error) {
      console.error('Error:', error.message);
      Alert.alert('Error', error.message);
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
      <Text style={styles.title}>Sign Up To Edufy</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={registered.username}
        onChangeText={(value) => handleChange('username', value)}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        value={registered.email}
        onChangeText={(value) => handleChange('email', value)}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry={true}
        value={registered.password}
        onChangeText={(value) => handleChange('password', value)}
      />
      <TextInput
        style={styles.input}
        placeholder="Role (student, teacher, admin)"
        value={registered.role}
        onChangeText={(value) => handleChange('role', value)}
      />
      <TextInput
        style={styles.input}
        placeholder="University"
        value={registered.university}
        onChangeText={(value) => handleChange('university', value)}
      />
      <TouchableOpacity style={styles.button} onPress={handleRegisterSubmit}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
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
    color: 'fff',
    fontSize: 18,
  },
});

export default RegistrationForm;