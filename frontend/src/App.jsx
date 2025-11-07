import {
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  RefreshCw,
  Shield,
  Stethoscope,
  X
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import DoctorApprovalScreen from './components/DoctorApprovalScreen';
import LiveRecorder from './components/LiveRecorder';
import PatientInfoForm from './components/PatientInfoForm';

// ═══════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
const SESSION_TIMEOUT = 1800000; // 30 minutes

// ═══════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ═══════════════════════════════════════════════════════════
function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [patientInfo, setPatientInfo] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [approvalId, setApprovalId] = useState(null);
  const [processingStatus, setProcessingStatus] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notifications, setNotifications] = useState([]);
  const [consultationHistory, setConsultationHistory] = useState([]);

  const sessionTimerRef = useRef(null);
  const autoSaveTimerRef = useRef(null);

  // ══════════════════════════════════════════════════════════
  // INITIALIZATION & CLEANUP
  // ══════════════════════════════════════════════════════════
  useEffect(() => {
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setSessionStartTime(Date.now());
    loadSavedState();
    loadConsultationHistory();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('keydown', handleKeyboardShortcuts);

    setupSessionTimeout();
    logEvent('session_started', { sessionId: newSessionId });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('keydown', handleKeyboardShortcuts);
      clearTimeout(sessionTimerRef.current);
      clearTimeout(autoSaveTimerRef.current);
      logEvent('session_ended', { 
        sessionId: newSessionId,
        duration: Date.now() - sessionStartTime 
      });
    };
  }, []);

  // ══════════════════════════════════════════════════════════
  // AUTO-SAVE FUNCTIONALITY
  // ══════════════════════════════════════════════════════════
  useEffect(() => {
    if (currentStep > 1 && (patientInfo || reportData)) {
      autoSaveTimerRef.current = setTimeout(() => {
        saveState();
      }, AUTO_SAVE_INTERVAL);
    }
    return () => clearTimeout(autoSaveTimerRef.current);
  }, [currentStep, patientInfo, reportData]);

  // ══════════════════════════════════════════════════════════
  // UTILITIES
  // ══════════════════════════════════════════════════════════
  const generateSessionId = () => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const logEvent = (eventName, data = {}) => {
    console.log(`[MediVoice Event] ${eventName}`, {
      timestamp: new Date().toISOString(),
      sessionId,
      ...data
    });
  };

  const showNotification = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now();
    const notification = { id, message, type };
    setNotifications(prev => [...prev, notification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, duration);
  }, []);

  const saveState = useCallback(() => {
    try {
      const state = {
        currentStep,
        patientInfo,
        reportData,
        approvalId,
        sessionId,
        timestamp: Date.now()
      };
      localStorage.setItem('medivoice_state', JSON.stringify(state));
      logEvent('state_saved');
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  }, [currentStep, patientInfo, reportData, approvalId, sessionId]);

  const loadSavedState = () => {
    try {
      const savedState = localStorage.getItem('medivoice_state');
      if (savedState) {
        const state = JSON.parse(savedState);
        const age = Date.now() - state.timestamp;
        if (age < 3600000) {
          setCurrentStep(state.currentStep || 1);
          setPatientInfo(state.patientInfo);
          setReportData(state.reportData);
          setApprovalId(state.approvalId);
          showNotification('Previous session restored', 'success');
          logEvent('state_restored', { age });
        } else {
          localStorage.removeItem('medivoice_state');
        }
      }
    } catch (error) {
      console.error('Failed to load saved state:', error);
      localStorage.removeItem('medivoice_state');
    }
  };

  const loadConsultationHistory = () => {
    try {
      const history = localStorage.getItem('medivoice_history');
      if (history) {
        setConsultationHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const saveToHistory = (consultation) => {
    try {
      const history = [...consultationHistory, consultation];
      const trimmedHistory = history.slice(-50);
      localStorage.setItem('medivoice_history', JSON.stringify(trimmedHistory));
      setConsultationHistory(trimmedHistory);
    } catch (error) {
      console.error('Failed to save to history:', error);
    }
  };

  const setupSessionTimeout = () => {
    sessionTimerRef.current = setTimeout(() => {
      showNotification('Session expired due to inactivity', 'warning');
      handleNewConsultation();
    }, SESSION_TIMEOUT);
  };

  const handleOnline = () => {
    setIsOnline(true);
    showNotification('Connection restored', 'success');
    logEvent('connection_restored');
  };

  const handleOffline = () => {
    setIsOnline(false);
    showNotification('Connection lost - Working offline', 'warning');
    logEvent('connection_lost');
  };

  const handleKeyboardShortcuts = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveState();
      showNotification('State saved', 'success', 2000);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      if (currentStep === 4) handleNewConsultation();
    }
  };

  // ══════════════════════════════════════════════════════════
  // STEP HANDLERS
  // ══════════════════════════════════════════════════════════
  const handlePatientInfoSubmit = useCallback((info) => {
    try {
      logEvent('patient_info_submitted', { name: info.name, age: info.age });
      setPatientInfo(info);
      setCurrentStep(2);
      saveState();
      showNotification(`Patient info saved for ${info.name}`, 'success');
    } catch (error) {
      console.error('Error handling patient info:', error);
      setErrorState({ message: 'Failed to save patient information', step: 1, error });
    }
  }, [saveState, showNotification]);

  const handleRecordingComplete = useCallback((report, id) => {
    try {
      logEvent('recording_completed', { approvalId: id });
      setReportData(report);
      setApprovalId(id);
      setCurrentStep(3);
      saveState();
      showNotification('Recording processed successfully', 'success');
    } catch (error) {
      console.error('Error handling recording:', error);
      setErrorState({ message: 'Failed to process recording', step: 2, error });
    }
  }, [saveState, showNotification]);

  const handleApprovalComplete = useCallback((pdfData) => {
    try {
      logEvent('approval_completed', { pdfFilename: pdfData?.pdf_filename });
      setReportData(prev => ({
        ...prev,
        pdf_filename: pdfData?.pdf_filename,
        pdf_path: pdfData?.pdf_path
      }));
      saveToHistory({
        id: approvalId,
        patientName: patientInfo?.name,
        date: new Date().toISOString(),
        pdfFilename: pdfData?.pdf_filename,
        sessionId
      });
      setCurrentStep(4);
      localStorage.removeItem('medivoice_state');
      showNotification('Report sent successfully!', 'success');
    } catch (error) {
      console.error('Error handling approval:', error);
      setErrorState({ message: 'Failed to complete approval', step: 3, error });
    }
  }, [approvalId, patientInfo, sessionId, saveToHistory, showNotification]);

  const handleNewConsultation = useCallback(() => {
    logEvent('new_consultation_started');
    setCurrentStep(1);
    setPatientInfo(null);
    setReportData(null);
    setApprovalId(null);
    setProcessingStatus('');
    setErrorState(null);
    localStorage.removeItem('medivoice_state');
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setSessionStartTime(Date.now());
    clearTimeout(sessionTimerRef.current);
    setupSessionTimeout();
    showNotification('Ready for new consultation', 'info');
  }, [showNotification]);

  const handleRetryStep = useCallback(() => {
    if (errorState) {
      setCurrentStep(errorState.step);
      setErrorState(null);
      showNotification('Retrying...', 'info');
    }
  }, [errorState, showNotification]);

  // ══════════════════════════════════════════════════════════
  // RENDER STEP CONTENT
  // ══════════════════════════════════════════════════════════
  const renderStepContent = () => {
    if (errorState) {
      return (
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl mx-auto text-center">
          <div className="mb-6">
            <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Something Went Wrong
          </h2>
          <p className="text-gray-600 mb-6">{errorState.message}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetryStep}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 font-semibold flex items-center"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Retry
            </button>
            <button
              onClick={handleNewConsultation}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 font-semibold"
            >
              Start Over
            </button>
          </div>
        </div>
      );
    }

    switch (currentStep) {
      case 1:
        return <PatientInfoForm onSubmit={handlePatientInfoSubmit} />;
      case 2:
        return <LiveRecorder patientInfo={patientInfo} onComplete={handleRecordingComplete} onStatusChange={setProcessingStatus} />;
      case 3:
        return <DoctorApprovalScreen reportData={reportData} patientInfo={patientInfo} approvalId={approvalId} onApprovalComplete={handleApprovalComplete} />;
      case 4:
        return (
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl mx-auto text-center">
            <div className="mb-6">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              🎉 Consultation Complete!
            </h2>
            <p className="text-gray-600 mb-6">
              The patient <strong>{patientInfo?.name}</strong> has been notified via email with their medical report.
            </p>
            {reportData?.pdf_filename && (
              <div className="mb-6">
                <a
                  href={`${API_URL}/api/download-pdf/${reportData.pdf_filename}`}
                  download
                  className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download PDF Report
                </a>
                <p className="text-xs text-gray-500 mt-2">{reportData.pdf_filename}</p>
              </div>
            )}
            <button
              onClick={handleNewConsultation}
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-8 py-3 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 font-semibold shadow-lg transform hover:scale-105"
            >
              Start New Consultation
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  // ══════════════════════════════════════════════════════════
  // MAIN RETURN
  // ══════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen py-8 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-white text-center py-2 px-4 z-50 shadow-lg">
          <div className="flex items-center justify-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            <span className="font-semibold">You are currently offline</span>
          </div>
        </div>
      )}

      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`
              rounded-lg shadow-lg p-4 min-w-72 max-w-sm
              transform transition-all duration-300
              ${notification.type === 'success' ? 'bg-green-500 text-white' : ''}
              ${notification.type === 'error' ? 'bg-red-500 text-white' : ''}
              ${notification.type === 'warning' ? 'bg-yellow-500 text-white' : ''}
              ${notification.type === 'info' ? 'bg-blue-500 text-white' : ''}
            `}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{notification.message}</span>
              <button
                onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                className="ml-4 hover:opacity-75"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <header className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 shadow-2xl rounded-2xl mb-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-xl shadow-lg transform hover:scale-110 transition-transform duration-300">
                <Stethoscope className="w-10 h-10 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white tracking-tight">MediVoice AI</h1>
                <p className="text-indigo-100 text-lg font-medium">Where Conversations Become Care</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`
                flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold shadow-lg
                ${isOnline ? 'bg-green-400 text-green-900' : 'bg-gray-400 text-gray-900'}
              `}>
                <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-900 animate-pulse' : 'bg-gray-900'}`} />
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </div>
              <div className="bg-green-400 text-green-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>HIPAA Ready</span>
              </div>
            </div>
          </div>
          {sessionId && (
            <div className="mt-4 text-indigo-200 text-xs flex items-center space-x-4">
              <span>Session: {sessionId.slice(-8)}</span>
              <span>•</span>
              <span>Started: {new Date(sessionStartTime).toLocaleTimeString()}</span>
              {consultationHistory.length > 0 && (
                <>
                  <span>•</span>
                  <span>History: {consultationHistory.length} consultations</span>
                </>
              )}
            </div>
          )}
        </div>
      </header>

            {processingStatus && (
        <div className="max-w-2xl mx-auto mb-6 bg-blue-50 border border-blue-200 rounded-xl shadow-md p-4 flex items-center space-x-3">
          <Clock className="w-5 h-5 text-blue-500" />
          <p className="text-blue-700 font-medium">{processingStatus}</p>
        </div>
      )}

      <main className="max-w-4xl mx-auto transition-all duration-500 ease-in-out">
        {renderStepContent()}
      </main>

      <footer className="mt-12 text-center text-gray-500 text-sm">
        <p className="mb-2">
          <strong>MediVoice AI</strong> © {new Date().getFullYear()} — Empowering Doctors with Intelligent Voice Technology
        </p>
        <p>
          <a
            href="https://medivoice.ai/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:underline"
          >
            Privacy Policy
          </a>
          {' • '}
          <a
            href="https://medivoice.ai/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:underline"
          >
            Terms of Use
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
