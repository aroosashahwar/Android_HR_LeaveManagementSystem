import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoginScreen = () => {
  const [EmpNo, setEmpNo] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const navigation = useNavigation();

  useEffect(() => {
    fetchCaptcha();
  }, []);

  const fetchCaptcha = async () => {
  try {
    //const res = await fetch('http://192.168.5.77:3000/captcha-base64', {

    const res = await fetch('http://testtwo.onebox.pk:2001/captcha-base64', {
      credentials: 'include',
    });
    const data = await res.json();
    setCaptchaQuestion(data.question); // store question text
  } catch (err) {
    console.error('Captcha error:', err);
  }
};


 const handleLogin = async () => {
  if (!EmpNo || !password || !captchaInput) {
    Alert.alert('Error', 'All fields are required');
    return;
  }

  try {
    const res = await fetch('http://testtwo.onebox.pk:2001/login', {

      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ EmpNo, password, captcha: captchaInput }),
    })
  ;

    let data = {};
      try {
        data = await res.json();
        console.log('🧾 Login response:', data);

      } catch (jsonError) {
        console.error('JSON parse error:', jsonError);
        Alert.alert('Error', 'Invalid response from server');
        return;
      }

      if (res.ok) {
        Alert.alert('Success', data.message);

        // ✅ Store token + empNo
      await AsyncStorage.setItem('empNo', EmpNo);
      
      if (data.token) {
  await AsyncStorage.setItem('token', data.token);
} else {
  console.warn('⚠️ No token received from server.');
}

      console.log('Stored token:', data.token);
      console.log('✅ Stored empNo and token');

        await AsyncStorage.setItem('empNo', EmpNo);
        console.log('✅ Stored empNo:', EmpNo);

        // Navigate based on role
        if (data.role === 'admin') {
          navigation.reset({
            index: 0,
            routes: [{ name: 'AdminDashboard' }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'LeaveForm' }],
          });
        }
      } else {
        Alert.alert('Login Failed', data.message || 'Check credentials');
        fetchCaptcha(); // refresh captcha
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Network or server issue');
    }
  };

  return (
 <View style={styles.container}>
  <Image
    source={require('../assets/images.png')}
    style={{
      width: 180,
      height: 80,
      resizeMode: 'contain',
      marginBottom: 20,
    }}
  />

  <Text style={styles.heading}>Login</Text>

  {/* Inputs + Captcha */}
  <TextInput
    style={styles.input}
    placeholder="Employee No"
    value={EmpNo}
    onChangeText={setEmpNo}
  />
  <TextInput
    style={styles.input}
    placeholder="Password"
    secureTextEntry
    value={password}
    onChangeText={setPassword}
  />

  {captchaQuestion !== '' && (
    <Text style={styles.captchaText}>
      {captchaQuestion} = ?
    </Text>
  )}
  <TextInput
    style={styles.input}
    placeholder="Write answer"
    autoCapitalize="characters"
    value={captchaInput}
    onChangeText={setCaptchaInput}
  />

  <TouchableOpacity onPress={fetchCaptcha}>
    <Text style={styles.refresh}>🔄 Refresh Captcha</Text>
  </TouchableOpacity>

  <TouchableOpacity style={styles.button} onPress={handleLogin}>
    <Text style={styles.buttonText}>Log In</Text>
  </TouchableOpacity>
</View>

  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  heading: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 30,
    fontFamily: 'Roboto',
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#d1d5db',
    borderWidth: 1,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
    fontFamily: 'System',
  },
  captchaText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 10,
    fontFamily: 'System',
  },
  refresh: {
    width: '100%',
    textAlign: 'right',
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 20,
    fontFamily: 'System',
  },
  button: {
    width: '100%',
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
});


