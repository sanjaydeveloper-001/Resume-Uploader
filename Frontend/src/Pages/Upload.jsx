import React, { useState, useEffect } from "react";
import {
  Upload,
  Trash2,
  File,
  Check,
  AlertCircle,
  Eye,
  Download,
} from "lucide-react";
import Overlay from './Overlay';

function UploadComponent() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [resumeInfo, setResumeInfo] = useState(null);
  const [hasExistingResume, setHasExistingResume] = useState(false);

  const API_URL = import.meta.env.VITE_BACKEND_LINK;
  console.log(API_URL);

  // Check if resume exists on component mount
  useEffect(() => {
    fetchResumeInfo();
  }, []);

  const fetchResumeInfo = async () => {
    try {
      const response = await fetch(`${API_URL}/resume-info`);
      if (response.ok) {
        const data = await response.json();
        setResumeInfo(data);
        setHasExistingResume(true);
        setUploadComplete(true);
      }
    } catch (err) {
      setHasExistingResume(false);
      console.log("No existing resume");
    }
  };

  const uploadToBackend = async (file) => {
    const formData = new FormData();
    formData.append("resume", file);

    try {
      const response = await fetch(`${API_URL}/upload-resume`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      return data;
    } catch (err) {
      throw new Error(err.message || "Failed to upload resume");
    }
  };

  const handleDeleteFile = async () => {
    try {
      const response = await fetch(`${API_URL}/delete-resume`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete resume');
      }

      setSelectedFile(null);
      setUploadComplete(false);
      setResumeInfo(null);
      setError(null);
      setHasExistingResume(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (file.type !== "application/pdf") {
        setError("Please select a PDF file");
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }

      setError(null);
      setSelectedFile(file);
      setUploadComplete(false);
    }
  };

  const handleUploadConfirm = async () => {
    if (!selectedFile) return;

    setIsUploading(true);

    try {
      const result = await uploadToBackend(selectedFile);
      setIsUploading(false);
      setUploadComplete(true);
      setHasExistingResume(true);
      setResumeInfo({
        filename: selectedFile.name,
        size: formatFileSize(selectedFile.size),
      });
    } catch (err) {
      setIsUploading(false);
      setError(err.message);
    }
  };

  const handleCancelUpload = () => {
    setSelectedFile(null);
    setUploadComplete(false);
    setError(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target === e.currentTarget) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Please drop a PDF file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }

      setError(null);
      setSelectedFile(file);
      setUploadComplete(false);
    }
  };

  const handleReplaceFile = () => {
    document.getElementById("fileInput").click();
  };

  const handleViewResume = () => {
    window.open(`${API_URL}/get-resume`, "_blank");
  };

  const handleDownloadResume = () => {
    window.open(`${API_URL}/download-resume`, "_blank");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 p-4 relative"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {isDragging && <Overlay />}

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8 relative z-10">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Upload Your Resume
          </h1>
          <p className="text-gray-500 text-sm">
            {hasExistingResume ?  'Sanjay, Your Existing Resume Here!' : 'Sanjay, No existing file here.'}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {/* Upload Area */}
          <div className="relative">
            <input
              type="file"
              id="fileInput"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {!selectedFile && !hasExistingResume ? (
              // No file selected and no existing resume
              <label
                htmlFor="fileInput"
                className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-12 cursor-pointer transition-all hover:border-blue-400 hover:bg-blue-50"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-blue-500" />
                </div>
                <p className="text-gray-700 font-medium mb-1">
                  Click to upload
                </p>
                <p className="text-gray-400 text-sm">
                  or drag and drop your file here
                </p>
              </label>
            ) : selectedFile && !uploadComplete ? (
              // File selected but not uploaded yet
              <div className="border-2 border-gray-200 rounded-xl p-6">
                {/* File Info */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <File className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-medium truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                {isUploading && (
                  <div className="mb-4">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full animate-pulse"
                        style={{ width: "70%" }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      Uploading...
                    </p>
                  </div>
                )}

                {/* Upload, Replace, Cancel Buttons */}
                {!isUploading && (
                  <div className="flex gap-3 flex-row-reverse">
                    <button
                      onClick={handleUploadConfirm}
                      className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Upload
                    </button>
                    <button
                      onClick={handleReplaceFile}
                      className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Replace
                    </button>
                    <button
                      onClick={handleCancelUpload}
                      className="px-4 py-3 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ) : uploadComplete && hasExistingResume ? (
              <div className="border-2 border-slate-200 bg-slate-50 rounded-xl p-6">
                {/* File Info */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                    <File className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-medium truncate">
                      {selectedFile?.name ||
                        resumeInfo?.filename ||
                        "Resume.pdf"}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {selectedFile
                        ? formatFileSize(selectedFile.size)
                        : resumeInfo?.size}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 text-green-600" />
                  </div>
                </div>

                {/* View and Download Buttons */}
                <div className="space-y-3">
                  {/* Primary actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleViewResume}
                      className="flex-1 px-4 py-3 rounded-xl border border-blue-300 bg-blue-100 text-blue-800 font-medium hover:bg-blue-200 hover:border-blue-400 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Eye className="w-4 h-4" />
                      View Resume
                    </button>

                    <button
                      onClick={handleDownloadResume}
                      className="flex-1 px-4 py-3 rounded-xl border border-green-300 bg-green-100 text-green-800 font-medium hover:bg-green-200 hover:border-green-400 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>

                  {/* Secondary actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleReplaceFile}
                      className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium hover:bg-white hover:border-slate-300 transition-all shadow-sm"
                    >
                      Replace File
                    </button>

                    <button 
                      onClick={handleDeleteFile}
                      className="px-4 py-3 rounded-xl border border-red-200 bg-red-100 text-red-700 font-medium hover:bg-red-200 transition-all shadow-sm">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadComponent;
