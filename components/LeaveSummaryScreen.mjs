import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, TouchableOpacity,Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';

export default function LeaveSummaryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { form } = route.params;

  const generatePDF = async () => {
    const htmlContent = `
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 30px;
              line-height: 1.6;
              font-size: 14px;
              color: #222;
            }
            h1 {
              text-align: center;
              margin-bottom: 30px;
              font-size: 22px;
            }
            .label {
              font-weight: bold;
              width: 150px;
              display: inline-block;
            }
            .section {
              margin-bottom: 15px;
            }
            .signature-line {
              margin-top: 50px;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <h1>Leave Application Form</h1>
          <div class="section"><span class="label">Employee Name:</span> ${form.EmployeeName}</div>
          <div class="section"><span class="label">Employee No:</span> ${form.EmpNo}</div>
          <div class="section"><span class="label">Department:</span> ${form.Department}</div>
          <div class="section"><span class="label">Designation:</span> ${form.Designation}</div>
          <div class="section"><span class="label">Leave Date:</span> ${new Date(form.LeaveDate).toDateString()}</div>
          <div class="section"><span class="label">Leave Type:</span> ${form.LeaveType}</div>
          <div class="section"><span class="label">Purpose:</span> ${form.LeavePurpose}</div>
          <div class="section"><span class="label">No. of Days:</span> ${form.NoOfDaysRequired}</div>
          <div class="section"><span class="label">Immediate Officer:</span> ${form.ImmediateOfficer}</div>
          <div class="section"><span class="label">General Manager:</span> ${form.GeneralManager}</div>

          <div class="signature-line">General Manager's Signature: ___________________________</div>
        </body>
      </html>
    `;

    try {
      const file = await RNHTMLtoPDF.convert({
        html: htmlContent,
        fileName: `Leave_Form_${form.EmpNo}`,
        directory: 'Documents',
      });

      return file.filePath;
    } catch (err) {
      console.error('PDF generation error:', err);
      Alert.alert('Error ❌', 'Failed to generate PDF');
      return null;
    }
  };

  const handleShare = async () => {
    const pdfPath = await generatePDF();
    if (!pdfPath) return;

    try {
      await Share.open({
        url: 'file://' + pdfPath,
        title: 'Share Leave Form',
        type: 'application/pdf',
      });

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      console.error('Share error:', err);
      Alert.alert('Error ❌', 'Sharing failed');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Leave Summary</Text>
      {Object.entries(form).map(([key, value]) => (
        <View key={key} style={styles.row}>
          <Text style={styles.label}>{key.replace(/([A-Z])/g, '$1')}:</Text>
          <Text style={styles.value}>{String(value)}</Text>
        </View>
      ))}
      <TouchableOpacity style={styles.button} onPress={handleShare}>
        <Text style={styles.buttonText}>Generate & Share PDF</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 25,
    textAlign: 'center',
    color: '#222',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  label: {
    fontWeight: '600',
    color: '#333',
    width: 150,
  },
  value: {
    color: '#555',
    flex: 1,
  },
  button: {
    marginTop: 30,
    backgroundColor: '#007bff',
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
