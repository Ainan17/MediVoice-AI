// ═══════════════════════════════════════════════════════════
// DOCTOR APPROVAL SCREEN - WITH EDITING
// Review, EDIT, and approve AI-generated medical report
// ═══════════════════════════════════════════════════════════

import axios from 'axios';
import { AlertTriangle, CheckCircle, Edit, FileText, Pill, Save } from 'lucide-react';
import { useState } from 'react';

const API_URL = 'http://localhost:5000';

function DoctorApprovalScreen({ reportData, patientInfo, approvalId, onApprovalComplete }) {
  const [sending, setSending] = useState(false);
  const [editMode, setEditMode] = useState({
    diagnoses: false,
    medications: false
  });
  
  const [editedReport, setEditedReport] = useState(reportData);

  // Toggle edit mode for specific section
  const toggleEdit = (section) => {
    setEditMode(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Handle diagnoses edit
  const handleDiagnosesChange = (value) => {
    const diagnosesArray = value.split('\n').filter(d => d.trim());
    setEditedReport(prev => ({
      ...prev,
      medical_information: {
        ...prev.medical_information,
        diagnoses: diagnosesArray
      }
    }));
  };

  // Handle medication edit
  const handleMedicationChange = (index, field, value) => {
    const updatedMedications = [...editedReport.medical_information.medications];
    updatedMedications[index] = {
      ...updatedMedications[index],
      [field]: value
    };
    setEditedReport(prev => ({
      ...prev,
      medical_information: {
        ...prev.medical_information,
        medications: updatedMedications
      }
    }));
  };

  // Add new medication
  const addMedication = () => {
    const newMed = {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    };
    setEditedReport(prev => ({
      ...prev,
      medical_information: {
        ...prev.medical_information,
        medications: [...prev.medical_information.medications, newMed]
      }
    }));
  };

  // Remove medication
  const removeMedication = (index) => {
    const updatedMedications = editedReport.medical_information.medications.filter((_, i) => i !== index);
    setEditedReport(prev => ({
      ...prev,
      medical_information: {
        ...prev.medical_information,
        medications: updatedMedications
      }
    }));
  };

  // Approve & Send
  const handleApprove = async () => {
    setSending(true);
    
    try {
      const response = await axios.post(`${API_URL}/api/approve-and-send`, {
        approval_id: approvalId,
        report_data: editedReport,
        patient_info: patientInfo
      });

      console.log('✅ Report sent:', response.data);
      onApprovalComplete(response.data.pdf_path);
      
    } catch (error) {
      console.error('❌ Error sending report:', error);
      alert('Error sending report: ' + (error.response?.data?.error || error.message));
    } finally {
      setSending(false);
    }
  };

  const medicalInfo = editedReport?.medical_information || {};

  return (
    <div className="bg-white rounded-xl shadow-2xl p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <FileText className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Doctor Approval Required
        </h2>
        <p className="text-gray-600">
          Review and edit the AI-generated report before sending
        </p>
      </div>

      {/* Patient Info */}
      <div className="bg-indigo-50 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-indigo-900 mb-2">Patient Information</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-indigo-700">Name:</span>
            <span className="ml-2 font-medium text-indigo-900">{patientInfo?.name}</span>
          </div>
          <div>
            <span className="text-indigo-700">Age:</span>
            <span className="ml-2 font-medium text-indigo-900">{patientInfo?.age}</span>
          </div>
          <div>
            <span className="text-indigo-700">Phone:</span>
            <span className="ml-2 font-medium text-indigo-900">{patientInfo?.phone}</span>
          </div>
          {patientInfo?.email && (
            <div>
              <span className="text-indigo-700">Email:</span>
              <span className="ml-2 font-medium text-indigo-900">{patientInfo.email}</span>
            </div>
          )}
        </div>
      </div>

      {/* Medical Information */}
      <div className="space-y-4 mb-6">
        
        {/* EDITABLE DIAGNOSES */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
              Diagnoses
            </h3>
            <button
              onClick={() => toggleEdit('diagnoses')}
              className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
            >
              {editMode.diagnoses ? (
                <>
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </>
              )}
            </button>
          </div>
          
          {editMode.diagnoses ? (
            <textarea
              value={medicalInfo.diagnoses?.join('\n') || ''}
              onChange={(e) => handleDiagnosesChange(e.target.value)}
              className="w-full border border-indigo-300 rounded p-3 text-sm focus:ring-2 focus:ring-indigo-500"
              rows="4"
              placeholder="Enter each diagnosis on a new line"
            />
          ) : (
            <ul className="space-y-1">
              {medicalInfo.diagnoses?.map((diagnosis, idx) => (
                <li key={idx} className="text-gray-700 text-sm">• {diagnosis}</li>
              )) || <li className="text-gray-500 text-sm">No diagnoses</li>}
            </ul>
          )}
        </div>

        {/* Symptoms (Read-only) */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Symptoms</h3>
          <ul className="space-y-1">
            {medicalInfo.symptoms?.map((symptom, idx) => (
              <li key={idx} className="text-gray-700 text-sm">• {symptom}</li>
            )) || <li className="text-gray-500 text-sm">No symptoms recorded</li>}
          </ul>
        </div>

        {/* EDITABLE MEDICATIONS */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Pill className="w-5 h-5 mr-2 text-blue-600" />
              Medications Prescribed
            </h3>
            <button
              onClick={() => toggleEdit('medications')}
              className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
            >
              {editMode.medications ? (
                <>
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </>
              )}
            </button>
          </div>
          
          <div className="space-y-3">
            {editMode.medications ? (
              <>
                {medicalInfo.medications?.map((med, idx) => (
                  <div key={idx} className="bg-blue-50 rounded p-3 border border-blue-200">
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <input
                        type="text"
                        value={med.name}
                        onChange={(e) => handleMedicationChange(idx, 'name', e.target.value)}
                        placeholder="Medication name"
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        value={med.dosage}
                        onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                        placeholder="Dosage"
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        value={med.frequency}
                        onChange={(e) => handleMedicationChange(idx, 'frequency', e.target.value)}
                        placeholder="Frequency"
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        value={med.duration}
                        onChange={(e) => handleMedicationChange(idx, 'duration', e.target.value)}
                        placeholder="Duration"
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      value={med.instructions}
                      onChange={(e) => handleMedicationChange(idx, 'instructions', e.target.value)}
                      placeholder="Instructions"
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm mb-2"
                    />
                    <button
                      onClick={() => removeMedication(idx)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                
                <button
                  onClick={addMedication}
                  className="w-full bg-blue-100 text-blue-700 py-2 rounded hover:bg-blue-200 text-sm font-medium"
                >
                  + Add Medication
                </button>
              </>
            ) : (
              <>
                {medicalInfo.medications?.map((med, idx) => (
                  <div key={idx} className="bg-blue-50 rounded p-3">
                    <p className="font-medium text-blue-900">{med.name}</p>
                    <p className="text-sm text-blue-700">
                      {med.dosage} • {med.frequency} • {med.duration}
                    </p>
                    {med.instructions && (
                      <p className="text-xs text-blue-600 mt-1">{med.instructions}</p>
                    )}
                  </div>
                )) || <p className="text-gray-500 text-sm">No medications prescribed</p>}
              </>
            )}
          </div>
        </div>

        {/* Prohibitions (Read-only) */}
        {medicalInfo.prohibitions && medicalInfo.prohibitions.length > 0 && (
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h3 className="text-lg font-semibold text-red-900 mb-3">⚠️ Prohibitions</h3>
            <ul className="space-y-1">
              {medicalInfo.prohibitions.map((prohibition, idx) => (
                <li key={idx} className="text-red-700 text-sm">• {prohibition}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendations (Read-only) */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recommendations</h3>
          <ul className="space-y-1">
            {medicalInfo.recommendations?.map((rec, idx) => (
              <li key={idx} className="text-gray-700 text-sm">• {rec}</li>
            )) || <li className="text-gray-500 text-sm">No recommendations</li>}
          </ul>
        </div>

        {/* Follow-up (Read-only) */}
        {medicalInfo.follow_up && (
          <div className="border border-gray-200 rounded-lg p-4 bg-yellow-50">
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">Follow-up</h3>
            <p className="text-yellow-800 text-sm">{medicalInfo.follow_up}</p>
          </div>
        )}
      </div>

      {/* Approve Button */}
      <div className="flex gap-4">
        <button
          onClick={handleApprove}
          disabled={sending}
          className="flex-1 bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg shadow-lg hover:shadow-xl disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {sending ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Sending...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-6 h-6" />
              <span>Approve & Send to Patient</span>
            </>
          )}
        </button>
      </div>

      <p className="text-center text-sm text-gray-500 mt-4">
        Report will be sent via Email and saved as PDF
      </p>
    </div>
  );
}

export default DoctorApprovalScreen;