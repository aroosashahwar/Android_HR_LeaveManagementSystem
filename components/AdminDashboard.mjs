import React, { useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const menuOptions = ['Leaves', 'Employee', 'YearlyLeave'];

export default function AdminDashboard({ navigation }) {
  const [selectedMenu, setSelectedMenu] = useState('Leaves');
  const [adminName, setAdminName] = useState('');
  const [leaveData, setLeaveData] = useState([]);
  const [employeeData, setEmployeeData] = useState([]);
  const [yearlyLeaveData, setYearlyLeaveData] = useState([]);


  // Load admin name from AsyncStorage
 useEffect(() => {
  const loadAdmin = async () => {
    try {
      const empNo = await AsyncStorage.getItem('empNo');
      const token = await AsyncStorage.getItem('token');

      if (!empNo || !token) {
        setAdminName('Admin');
        return;
      }

      const res = await axios.get(`http://testtwo.onebox.pk:2001/api/employees/${empNo}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAdminName(res.data.EmployeeName || 'Admin');
    } catch (err) {
      console.error('❌ Failed to load admin name:', err);
      setAdminName('Admin');
    }
  };

  loadAdmin();
  fetchLeaves(); // Still load leaves on mount
}, []);

  useFocusEffect(
  React.useCallback(() => {
    fetchLeaves(); // 🔁 Re-fetch leave data when returning from EditLeaveScreen
  }, [])
);


useFocusEffect(
  React.useCallback(() => {
    if (selectedMenu === 'Leaves') {
      fetchLeaves();
    } else if (selectedMenu === 'Employee') {
      fetchEmployees();
    } else if (selectedMenu === 'YearlyLeave') {
      fetchYearlyLeaves();
    }
  }, [selectedMenu])
);



//Fetch Leaves from LeaveTable
  const fetchLeaves = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get('http://testtwo.onebox.pk:2001/api/leaves', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaveData(res.data);
    } catch (err) {
      console.error('Failed to load leaves:', err);
    }
  };


  //Fetch Employees From EmployeeTable
  const fetchEmployees = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const res = await axios.get('http://testtwo.onebox.pk:2001/api/employees', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setEmployeeData(res.data);
  } catch (err) {
    console.error('Failed to load employees:', err);
  }
};


//Fetch YearlyLeave function
const fetchYearlyLeaves = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const res = await axios.get('http://testtwo.onebox.pk:2001/api/yearlyleave', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setYearlyLeaveData(res.data);
  } catch (err) {
    console.error('Failed to load yearly leaves:', err);
  }
};


  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const handleDelete = async (id) => {
    Alert.alert('Confirm', 'Are you sure you want to delete this leave?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('token');
            await axios.delete(`http://testtwo.onebox.pk:2001/api/leaves/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            fetchLeaves(); // Refresh
          } catch (err) {
            Alert.alert('Error', 'Failed to delete leave');
          }
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Image
          source={require('../assets/images.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.welcome}>Welcome, {adminName}</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Sidebar Menu */}
      <View style={styles.menu}>
        {menuOptions.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setSelectedMenu(item)}
            style={[
              styles.menuItem,
              selectedMenu === item && styles.selectedMenuItem
            ]}
          >
            <Text
              style={[
                styles.menuText,
                selectedMenu === item && styles.selectedMenuText
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content View */}
      <ScrollView contentContainerStyle={styles.content}>
        {selectedMenu === 'Leaves' && (
          <View>
            <Text style={styles.sectionTitle}>📋 Leave Requests</Text>
            {leaveData.map((leave) => (
              <View key={leave.LeaveID} style={styles.card}>
                <Text>🆔 {leave.LeaveID}</Text>
                <Text>👤 {leave.EmployeeName}</Text>
                <Text>📅 {leave.LeaveDate}</Text>
                <Text>📝 {leave.LeavePurpose}</Text>
                <Text>Status: {leave.LeaveStatus}</Text>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => navigation.navigate('EditLeave', { leave })}
          >
                <Text style={{ color: 'Blue' }}>✏️ Edit</Text>
                </TouchableOpacity>

                  <TouchableOpacity onPress={() => handleDelete(leave.LeaveID)}>
                    <Text style={[styles.actionButton, { color: 'red' }]}>🗑️ Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}


        {/* Placeholder for Employee */}
        {selectedMenu === 'Employee' && (
          <View>
              <Text style={styles.sectionTitle}>👥 Employee Records</Text>
    
        <TouchableOpacity
          style={[styles.addBtn, { marginBottom: 10 }]}
          onPress={() => navigation.navigate('AddEmployee')}
      >
        <Text style={{ color: 'Blue', fontWeight: 'bold' }}>➕ Add New Employee</Text>
        </TouchableOpacity>

        {employeeData.map((emp) => (
           <View key={emp.EmployeeId} style={styles.card}>
               <Text>🆔 ID: {emp.EmployeeId}</Text>
              <Text>👤 Name: {emp.EmployeeName}</Text>
              <Text>🆔 Emp No: {emp.EmpNo}</Text>
              <Text>🛡️ Role: {emp.role}</Text>
              <Text>🔒 Password: {emp.password}</Text>
            </View>
       ))}
    </View>
    )}


        {/* Placeholder for YearlyLeave */}
       {selectedMenu === 'YearlyLeave' && (
  <View>
    <Text style={styles.sectionTitle}>📅 Yearly Leave Summary</Text>
    {yearlyLeaveData.length === 0 ? (
      <Text>No records found.</Text>
    ) : (
      yearlyLeaveData.map((item) => (
        <View key={item.yearlyLeaveID} style={styles.card}>
          <Text>🆔 ID: {item.yearlyLeaveID}</Text>
          <Text>👤 Employee ID: {item.EmployeeId}</Text>
          <Text>🪪 Leave ID: {item.LeaveID}</Text>
          <Text>📅 Start: {item.startDate}</Text>
          <Text>📅 End: {item.endDate}</Text>
          <Text>🗓️ Duty Period: {item.periodOfDuty}</Text>
          <Text>🧮 At Credit: {item.leaveAtCredit}</Text>
          <Text>✅ Availed: {item.leaveAvailed}</Text>
          <Text>🔁 Balance: {item.balanceLeave}</Text>
          <Text>📝 Remarks: {item.remarks}</Text>
        </View>
      ))
    )}
  </View>
)}

    </ScrollView> 
  </View> // ✅ Root <View>
)};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0d47a1',
    padding: 15,
  },
  welcome: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  logout: {
    color: '#ffeb3b',
    fontWeight: '600',
    fontSize: 14,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  menu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#e3f2fd',
    paddingVertical: 10,
  },
  menuItem: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  selectedMenuItem: {
    backgroundColor: '#1976d2',
  },
  menuText: {
    color: '#333',
    fontWeight: '600',
  },
  selectedMenuText: {
    color: '#fff',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    gap: 15,
  },
  editBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#e3f2fd',
    borderRadius: 6,
  },
  addBtn: {
    padding: 10,
    backgroundColor: '#c8e6c9',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  actionButton: {
    fontWeight: '600',
    fontSize: 14,
  },
});


