// ═══════════════════════════════════════
// FILE UPLOAD - Alternative to live recording
// ═══════════════════════════════════════

import axios from 'axios';
import { File, Loader, Upload } from 'lucide-react';
import { useState } from 'react';

function FileUpload({ patientInfo, onComplete }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const validTypes = ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/ogg', 'audio/webm'];
      if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|m4a|ogg|webm)$/i)) {
        alert('Please select a valid audio file (MP3, WAV, M4A, OGG, WEBM)');
        return;
      }

      // Check file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        alert('File size must be less than 100MB');
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('audio', selectedFile);
    formData.append('patient_info', JSON.stringify(patientInfo));

    try {
      const response = await axios.post(
        'http://localhost:5000/api/transcribe',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          }
        }
      );

      if (response.data) {
        onComplete(response.data.report, response.data.approval_id);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
        Upload Audio File
      </h2>
      
      <p className="text-gray-600 mb-6 text-center">
        Have a pre-recorded consultation? Upload it here.
      </p>

      {/* File Drop Zone */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
        <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        
        {selectedFile ? (
          <div className="mb-4">
            <File className="w-12 h-12 mx-auto text-indigo-600 mb-2" />
            <p className="font-semibold text-gray-900">{selectedFile.name}</p>
            <p className="text-sm text-gray-600">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        ) : (
          <p className="text-gray-600 mb-4">
            Click to select or drag and drop an audio file
          </p>
        )}

        <input
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
          onChange={handleFileSelect}
          className="hidden"
          id="audio-file-input"
          disabled={isUploading}
        />
        
        <label
          htmlFor="audio-file-input"
          className={`inline-block px-6 py-3 rounded-lg font-semibold cursor-pointer transition-colors ${
            isUploading
              ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
              : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
          }`}
        >
          {selectedFile ? 'Change File' : 'Select File'}
        </label>
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Uploading & Processing...</span>
            <span className="text-sm font-semibold text-indigo-600">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload Button */}
      {selectedFile && !isUploading && (
        <button
          onClick={handleUpload}
          className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold flex items-center justify-center"
        >
          <Upload className="w-5 h-5 mr-2" />
          Upload & Process
        </button>
      )}

      {/* Loading State */}
      {isUploading && uploadProgress === 100 && (
        <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <div className="flex items-center">
            <Loader className="w-5 h-5 text-blue-600 animate-spin mr-3" />
            <p className="text-blue-700">
              AI is processing your audio... This may take a minute.
            </p>
          </div>
        </div>
      )}

      {/* Supported Formats */}
      <div className="mt-6 text-center text-sm text-gray-500">
        <p>Supported formats: MP3, WAV, M4A, OGG, WEBM</p>
        <p>Maximum file size: 100MB</p>
      </div>
    </div>
  );
}

export default FileUpload;