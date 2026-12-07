import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
//import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
//import { faLock } from '@fortawesome/free-solid-svg-icons';

const ConfirmPassword = () => {
  const navigation = useNavigation();
  const route = useRoute();
 

  const [resetInfo, setResetInfo] = useState({
    password: '',
    confirmPassword: ''
  });

  const handleResetChange = (name, value) => {
    setResetInfo({
      ...resetInfo,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    const { id, token } = route.params;
    if (resetInfo.password !== resetInfo.confirmPassword) {
      Alert.alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`http://10.62.48.82:3000/resetPassword/${id}/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          password: resetInfo.password
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update password');
      }

      const data = await response.json();
      // Store the token in AsyncStorage or handle accordingly
      navigation.navigate('LoginPage');
    } catch (error) {
      console.error('Error:', error.message);
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>Reset your Password</Text>
        </View>
        <View style={styles.inputGroup}>
          <TextInput
            style={styles.input}
            placeholder="New Password"
            secureTextEntry
            value={resetInfo.password}
            onChangeText={(text) => handleResetChange('password', text)}
          />
          {/* <FontAwesomeIcon icon={faLock} style={styles.icon} />*/}
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            secureTextEntry
            value={resetInfo.confirmPassword}
            onChangeText={(text) => handleResetChange('confirmPassword', text)}
          />
         {/* <FontAwesomeIcon icon={faLock} style={styles.icon} />*/}
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Click Reset</Text>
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
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    height: 40,
    borderColor: '#3AAFA9',
    borderWidth: 1.5,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  /*icon: {
    position: 'absolute',
    right: 10,
    top: 10,
    color: '#999',
  },*/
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

export default ConfirmPassword;
