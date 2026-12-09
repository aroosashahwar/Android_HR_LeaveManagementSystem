import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import axios from 'axios';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';

const EditLeaveScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { leave } = route.params;

  const [form, setForm] = useState({
    ...leave,
    LeaveDate: new Date(leave.LeaveDate),
    LeaveStatus: leave.LeaveStatus || 'Pending',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleUpdate = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.put(
        `http://testtwo.onebox.pk:2001/api/leaves/${leave.LeaveID}`,
        {
          ...form,
          LeaveDate: form.LeaveDate.toISOString().split('T')[0],
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      Alert.alert('Success ✅', 'Leave updated successfully!');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Error ❌', 'Failed to update leave');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📝 Edit Leave</Text>

      <Text style={styles.label}>👤 Employee Name</Text>
      <TextInput
        value={form.EmployeeName}
        onChangeText={(text) => setForm({ ...form, EmployeeName: text })}
        style={styles.input}
      />

      <Text style={styles.label}>🆔 Emp No</Text>
      <TextInput
        value={form.EmpNo}
        onChangeText={(text) => setForm({ ...form, EmpNo: text })}
        style={styles.input}
      />

      <Text style={styles.label}>📅 Leave Date</Text>
      <TouchableOpacity
        style={styles.dateBtn}
        onPress={() => setShowDatePicker(true)}
      >
        <Text>{form.LeaveDate.toDateString()}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={form.LeaveDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setForm({ ...form, LeaveDate: selectedDate });
            }
          }}
        />
      )}

      <Text style={styles.label}>📂 Department</Text>
      <Picker
        selectedValue={form.Department}
        onValueChange={(itemValue) =>
          setForm({ ...form, Department: itemValue })
        }
        style={styles.input}
      >
        <Picker.Item label="Select Department" value="" />
                    <Picker.Item label="Admin" value="Admin" />
                    <Picker.Item label="Operation" value="Operation" />
                    <Picker.Item label="Finance" value="Finance" />
                    <Picker.Item label="Events" value="Events" />
                    <Picker.Item label="IT" value="IT" />
                    <Picker.Item label="Transport" value="Transport" />
                    <Picker.Item label="P & D" value="P & D" />
                  </Picker>

      <Text style={styles.label}>🪪 Designation</Text>
      <TextInput
        value={form.Designation}
        onChangeText={(text) => setForm({ ...form, Designation: text })}
        style={styles.input}
      />

      <Text style={styles.label}>📌 Leave Type</Text>
      <Picker
        selectedValue={form.LeaveType}
        onValueChange={(itemValue) =>
          setForm({ ...form, LeaveType: itemValue })
        }
        style={styles.input}
      >
       <Picker.Item label="Select Leave Type" value="" />
                   <Picker.Item label="Casual" value="Casual" />
                   <Picker.Item label="Medical" value="Medical" />
                   <Picker.Item label="Earned" value="Earned" />
                   <Picker.Item label="Maternity" value="Maternity" />
                   <Picker.Item label="Paternity" value="Paternity" />
                 </Picker>

      <Text style={styles.label}>📝 Purpose</Text>
      <TextInput
        value={form.LeavePurpose}
        onChangeText={(text) => setForm({ ...form, LeavePurpose: text })}
        style={styles.input}
      />

      <Text style={styles.label}>📅 Days Required</Text>
      <TextInput
        value={String(form.NoOfDaysRequired)}
        onChangeText={(text) =>
          setForm({ ...form, NoOfDaysRequired: text })
        }
        style={styles.input}
        keyboardType="numeric"
      />

      <Text style={styles.label}>👨‍💼 Immediate Officer</Text>
      <TextInput
        value={form.ImmediateOfficer}
        onChangeText={(text) => setForm({ ...form, ImmediateOfficer: text })}
        style={styles.input}
      />

      <Text style={styles.label}>👨‍💼 General Manager</Text>
      <Picker
        selectedValue={form.GeneralManager}
        onValueChange={(itemValue) =>
          setForm({ ...form, GeneralManager: itemValue })
        }
        style={styles.input}
      >
        <Picker.Item label="Select GM" value="" />
                   <Picker.Item label="Admin" value="Admin" />
                   <Picker.Item label="Finance" value="Finance" />
                   <Picker.Item label="Operation" value="Operation" />
                 </Picker>

      <Text style={styles.label}>📌 Leave Status</Text>
      <Picker
        selectedValue={form.LeaveStatus}
        onValueChange={(itemValue) =>
          setForm({ ...form, LeaveStatus: itemValue })
        }
        style={styles.input}
      >
        <Picker.Item label="Pending" value="Pending" />
        <Picker.Item label="Approved" value="Approved" />
        <Picker.Item label="Rejected" value="Rejected" />
      </Picker>

      <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
        <Text style={styles.updateBtnText}>Update Leave</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    marginBottom: 5,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    marginBottom: 15,
  },
  dateBtn: {
    padding: 10,
    backgroundColor: '#f1f1f1',
    borderRadius: 6,
    marginBottom: 15,
  },
  updateBtn: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10,
  },
  updateBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default EditLeaveScreen;
