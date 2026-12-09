import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';
import { useRoute, useNavigation } from '@react-navigation/native';


const LeaveForm = () => {
  const route = useRoute();
  const employee = route.params?.employee;

  console.log('Route params =>', route.params);

  const [form, setForm] = useState({
    LeaveID: '',
    LeaveDate: new Date(),
    EmployeeName: '',
    EmpNo: '',
    EmpStatus: '',
    Department: '',
    Designation: '',
    LeaveType: '',
    LeavePurpose: '',
    NoOfDaysRequired: '',
    ImmediateOfficer: '',
    GeneralManager: '',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);

useEffect(() => {
  const fetchLeaveID = async () => {
    try {
      const res = await axios.get('http://testtwo.onebox.pk:2001/api/leaves/next-id');
      const nextID = res.data?.nextID || 1;

      console.log(`Fetched next LeaveID => ${nextID}`);

      setForm(prev => ({
        ...prev,
        LeaveID: nextID, // leave ID from leaves table
      }));
    } catch (e) {
      console.error('GET /api/leaves/next-id failed', e.message);
      Alert.alert('Network Error', 'Could not load leave info');
    }
  };

  fetchLeaveID();
}, []);


useEffect(() => {
  const fetchEmployeeInfo = async () => {
    try {
      const empNo = await AsyncStorage.getItem('empNo'); // Or from context/state

      console.log('📦 Fetched empNo from storage:', empNo); // <== log this

      if (!empNo){
        console.warn('❌ empNo not found in AsyncStorage');
        return;
      }

      const res = await axios.get(`http://testtwo.onebox.pk:2001/api/employees/${empNo}`);
      const employee = res.data;

      console.log('Fetched employee info:', employee);

      setForm(prev => ({
        ...prev,
        EmployeeName: employee.EmployeeName || '',
        EmpNo: employee.EmpNo || '',
        EmpStatus: employee.EmpStatus || '',
        Department: employee.Department || '',
        Designation: employee.Designation || '',
      }));
    } catch (error) {
      console.error('Failed to fetch employee info:', error.message);
      Alert.alert('Error', 'Could not load employee info');
    }
  };

  fetchEmployeeInfo();
}, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const navigation = useNavigation();

  
const checkEarnedLeaveEligibility = async () => {
  try {
    const empNo = await AsyncStorage.getItem('empNo');
    const token = await AsyncStorage.getItem('token');

    const res = await axios.get(`http://testtwo.onebox.pk:2001/api/employees/${empNo}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const dateOfJoining = new Date(res.data.DateOfJoining);
    const today = new Date();

    const diffInMs = today - dateOfJoining;
    const diffInYears = diffInMs / (1000 * 60 * 60 * 24 * 365);

    if (diffInYears < 1) {
      Alert.alert('You cannot take Earned Leaves', 'You must complete 1 year of service.');
      return false;
    }

    return true;
  } catch (error) {
    console.error('❌ Failed to check eligibility:', error.message);
    Alert.alert('Error', 'Failed to check eligibility for Earned Leave.');
    return false;
  }
};



  const handleSubmit = async () => {
    const {
      EmployeeName,
      EmpNo,
      EmpStatus,
      Department,
      Designation,
      LeaveType,
      LeavePurpose,
      NoOfDaysRequired,
      ImmediateOfficer,
      GeneralManager,
    } = form;

    if (!EmpStatus || !Department || !Designation || !LeaveType || !LeavePurpose || !NoOfDaysRequired || !ImmediateOfficer || !GeneralManager) {
      Alert.alert('Validation Error', 'Please fill all required fields.');
      return;
    }

    const payload = {
  LeaveDate: form.LeaveDate.toISOString().split('T')[0],
  EmployeeName: form.EmployeeName,
  EmpNo: form.EmpNo,
  EmpStatus: form.EmpStatus,
  Department: form.Department,
  Designation: form.Designation,
  LeaveType: form.LeaveType,
  LeavePurpose: form.LeavePurpose,
  NoOfDaysRequired: form.NoOfDaysRequired,
  ImmediateOfficer: form.ImmediateOfficer,
  GeneralManager: form.GeneralManager,
};


  console.log('📤 Sending form payload:', payload);

    try {

      // ✅ Get token from AsyncStorage
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      Alert.alert('Unauthorized ❌', 'You are not logged in. Please login again.');
      return;
    }

    if (form.LeaveType === 'Earned') {
  const eligible = await checkEarnedLeaveEligibility();
  if (!eligible) return; // stop submission
}

      // ✅ Send token in Authorization header
    const res = await axios.post('http://testtwo.onebox.pk:2001/api/leaves', payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

         console.log('✅ Backend response:', res.data);

      Alert.alert('Success ✅', 'Leave submitted successfully!');
      navigation.reset({
          index: 0,
          routes: [
      {
          name: 'LeaveSummary',
          params: { form },
      },
  ],
});
       setForm(prev => ({
      ...prev,
      LeaveID: prev.LeaveID + 1,
      LeaveDate: new Date(),
      EmpStatus: '',
      Department: '',
      Designation: '',
      LeaveType: '',
      LeavePurpose: '',
      NoOfDaysRequired: '',
      ImmediateOfficer: '',
      GeneralManager: '',
    }));

   
    } catch (error) {
  console.error('❌ Error submitting leave:', error);

  if (error.response && error.response.data && error.response.data.message) {
    Alert.alert('Leave Request Denied ❌', error.response.data.message);
    return; // 🛑 Prevent showing generic alert
  }

  // Only show this if no specific backend message was received
  Alert.alert('Error ❌', 'Failed to submit leave. Please try again.');

}
  };


  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView
  contentContainerStyle={styles.container}
  keyboardShouldPersistTaps="handled"
>
        <Text style={styles.heading}>Leave Application Form</Text>

       <TextInput
         value={form.LeaveID != null ? String(form.LeaveID) : ''}
         editable={false}
         style={[styles.input, styles.readonlyInput]}
    />

        <TextInput style={[styles.input, styles.readonlyInput]} placeholder="Leave Date" value={form.LeaveDate.toDateString()} editable={false} />

         <TextInput
          value={form.EmployeeName || ''}
          editable={false}
          style={[styles.input, styles.readonlyInput]}
    />

        <TextInput
          value={form.EmpNo ? String(form.EmpNo) : ''}
          editable={false}
          style={[styles.input, styles.readonlyInput]}
    />

        <Text style={styles.label}>Employee Status</Text>
        
        <View style={styles.pickerWrapper}>

          <Picker selectedValue={form.EmpStatus} onValueChange={value => handleChange('EmpStatus', value)}>
            <Picker.Item label="Select Status" value="" />
            <Picker.Item label="Regular" value="Regular" />
            <Picker.Item label="Contract" value="Contract" />
            <Picker.Item label="Daily Wage" value="Daily Wage" />
          </Picker>
        </View>

        <Text style={styles.label}>Department</Text>
        <View style={styles.pickerWrapper}>
          <Picker selectedValue={form.Department} onValueChange={value => handleChange('Department', value)}>
            <Picker.Item label="Select Department" value="" />
            <Picker.Item label="Admin" value="Admin" />
            <Picker.Item label="Operation" value="Operation" />
            <Picker.Item label="Finance" value="Finance" />
            <Picker.Item label="Events" value="Events" />
            <Picker.Item label="IT" value="IT" />
            <Picker.Item label="Transport" value="Transport" />
            <Picker.Item label="P & D" value="P & D" />
          </Picker>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Designation"
          value={form.Designation}
          onChangeText={text => handleChange('Designation', text)}
        />

        <Text style={styles.label}>Leave Type</Text>
        <View style={styles.pickerWrapper}>
          <Picker selectedValue={form.LeaveType} onValueChange={value => handleChange('LeaveType', value)}>
            <Picker.Item label="Select Leave Type" value="" />
            <Picker.Item label="Casual" value="Casual" />
            <Picker.Item label="Medical" value="Medical" />
            <Picker.Item label="Earned" value="Earned" />
            <Picker.Item label="Maternity" value="Maternity" />
            <Picker.Item label="Paternity" value="Paternity" />
          </Picker>
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Leave Purpose"
          multiline
          numberOfLines={3}
          value={form.LeavePurpose}
          onChangeText={text => handleChange('LeavePurpose', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="No of Days Required"
          keyboardType="numeric"
          value={form.NoOfDaysRequired}
          onChangeText={text => handleChange('NoOfDaysRequired', text)}
        />

        <TextInput
          style={styles.input}
          placeholder="Immediate Officer"
          value={form.ImmediateOfficer}
          onChangeText={text => handleChange('ImmediateOfficer', text)}
        />

        <Text style={styles.label}>General Manager</Text>
        <View style={styles.pickerWrapper}>
          <Picker selectedValue={form.GeneralManager} onValueChange={value => handleChange('GeneralManager', value)}>
            <Picker.Item label="Select GM" value="" />
            <Picker.Item label="Admin" value="Admin" />
            <Picker.Item label="Finance" value="Finance" />
            <Picker.Item label="Operation" value="Operation" />
          </Picker>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </TouchableWithoutFeedback>
  );
};

export default LeaveForm;


const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  heading: {
    fontSize: 24,
    marginBottom: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: '#222',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 6,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    color: '#333',
  },
  readonlyInput: {
    fontWeight: 'bold',
    backgroundColor: '#eef2f5', // light blue-gray shade
    borderColor: '#bbb',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#f9f9f9',
    marginBottom: 15,
    overflow: 'hidden',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    color: '#444',
  },
  submitButton: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 25,
  },
  submitText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
