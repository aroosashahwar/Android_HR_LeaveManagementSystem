import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
//import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
//import { faEnvelope } from '@fortawesome/free-solid-svg-icons';

const ResetPassword = () => {
  const [resetInfo, setResetInfo] = useState({
    email: ''
  });

  const handleResetChange = (name, value) => {
    setResetInfo({
      ...resetInfo,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    Alert.alert("Check your mail");

    try {
      const response = await fetch('http://10.62.48.82:3000/resetPassword', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: resetInfo.email
        })
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      // Store the token in AsyncStorage or handle accordingly
    } catch (error) {
      console.error('Error:', error.message);
    }
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.para}>Enter your email and we'll send you a link to reset your password</Text>
        </View>
        <View style={styles.inputGroup}>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={resetInfo.email}
            onChangeText={(text) => handleResetChange('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {/*<FontAwesomeIcon icon={faEnvelope} style={styles.icon} />*/}
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Send Reset Email</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    padding: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 5,
    backgroundColor: '#fff',
  },
  titleSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  para: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1.5,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  icon: {
    marginLeft: 10,
    color: '#999',
  },
  button: {
    backgroundColor: '#3AAFA9',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
  },
});

export default ResetPassword;
