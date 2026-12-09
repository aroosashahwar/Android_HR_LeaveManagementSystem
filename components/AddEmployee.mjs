import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { KeyboardAvoidingView, Platform } from 'react-native';

export default function AddEmployee({ navigation }) {
  const [form, setForm] = useState({
    EmployeeId: '',
    EmpNo: '',
    EmployeeName: '',
    password: '',
    role: ''
  });

  useEffect(() => {
  const fetchNextId = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get('http://testtwo.onebox.pk:2001/api/employees/next-id', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setForm(prev => ({ ...prev, EmployeeId: String(res.data.nextId) }));
    } catch (err) {
      console.error('❌ Failed to load next ID:', err);
    }
  };

  fetchNextId();
}, []);


  const handleAddEmployee = async () => {
    try {

      const token = await AsyncStorage.getItem('token');
      await axios.post('http://testtwo.onebox.pk:2001/api/employees', {
        EmpNo: form.EmpNo,
        EmployeeName: form.EmployeeName,
        password: form.password, // plaintext password
        role: form.role,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('✅ Success', 'Employee added successfully!');
      navigation.goBack();
    } catch (err) {
      console.error('❌ Add Employee Error:', err);
      Alert.alert('Error', 'Failed to add employee');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >

   <TouchableWithoutFeedback onPress={Keyboard.dismiss}>

    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>➕ Add New Employee</Text>

      <TextInput
        placeholder="Employee ID"
        style={styles.input}
        value={form.EmployeeId}
        editable={false} // Make non-editable
        onChangeText={(text) => setForm({ ...form, EmployeeId: text })}
      />
      <TextInput
        placeholder="Emp No"
        style={styles.input}
        value={form.EmpNo}
        onChangeText={(text) => setForm({ ...form, EmpNo: text })}
      />
      <TextInput
        placeholder="Employee Name"
        style={styles.input}
        value={form.EmployeeName}
        onChangeText={(text) => setForm({ ...form, EmployeeName: text })}
      />
      <TextInput
        placeholder="Password"
        style={styles.input}
        value={form.password}
        secureTextEntry
        onChangeText={(text) => setForm({ ...form, password: text })}
      />
      <TextInput
        placeholder="Role (e.g., admin, employee)"
        style={styles.input}
        value={form.role}
        onChangeText={(text) => setForm({ ...form, role: text })}
      />

      <TouchableOpacity style={styles.addBtn} onPress={handleAddEmployee}>
        <Text style={styles.addBtnText}>Add</Text>
      </TouchableOpacity>
    </ScrollView>
    </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
    flexGrow: 1
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15
  },
  addBtn: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  addBtnText: {
    color: 'white',
    fontWeight: 'bold'
  }
});
