import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import apiService from '../services/api';
import { FileUploadResponse, ResumeStatus } from '../types';

interface UploadedFile {
  file: File;
  id: string;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: FileUploadResponse;
  error?: string;
}

interface ResumeUploadDropzoneProps {
  onUploadComplete?: (results: FileUploadResponse[], files: File[]) => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
  candidateEmail?: string;
}

const ResumeUploadDropzone: React.FC<ResumeUploadDropzoneProps> = ({
  onUploadComplete,
  onUploadError,
  maxFiles = 10,
  candidateEmail
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    console.log('onDrop triggered with files:', acceptedFiles);
    if (acceptedFiles.length === 0) {
      console.log('No accepted files, returning early');
      return;
    }

    console.log('Starting upload process for', acceptedFiles.length, 'files');
    setIsUploading(true);
    const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'uploading',
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    try {
      if (acceptedFiles.length === 1) {
        // Single file upload
        console.log('Using single file upload');
        await uploadSingleFile(acceptedFiles[0], newFiles[0].id);
      } else {
        // Bulk upload
        console.log('Using bulk upload');
        await uploadBulkFiles(acceptedFiles, newFiles);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      onUploadError?.(error.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  }, [candidateEmail, onUploadComplete, onUploadError]);

  const uploadSingleFile = async (file: File, fileId: string) => {
    try {
      updateFileStatus(fileId, 'uploading', 50);
      
      const result = await apiService.uploadResume(file, candidateEmail);
      
      // Handle different response statuses
      if (result.status === ResumeStatus.DUPLICATE) {
        // Handle duplicate case
        updateFileStatus(fileId, 'failed', 0, result.message || 'Duplicate resume detected');
        onUploadComplete?.([{
          resume_id: '',
          status: ResumeStatus.DUPLICATE,
          processing_time: 0,
          message: result.message || 'Duplicate resume detected'
        }], [file]);
        return;
      }
      
      if (result.status === ResumeStatus.PROCESSING && result.resume_id) {
        updateFileStatus(fileId, 'processing', 75);
        // Poll for completion
        await pollResumeStatus(result.resume_id, fileId, [file], 0);
      } else {
        // Handle other statuses
        updateFileStatus(fileId, 'failed', 0, result.message || 'Upload failed');
        onUploadComplete?.([{
          resume_id: result.resume_id || '',
          status: ResumeStatus.FAILED,
          processing_time: 0,
          message: result.message || 'Upload failed'
        }], [file]);
      }
      
    } catch (error: any) {
      updateFileStatus(fileId, 'failed', 0, error.message);
      onUploadError?.(error.message);
    }
  };

  const uploadBulkFiles = async (files: File[], fileObjects: UploadedFile[]) => {
    try {
      // Update all files to uploading
      fileObjects.forEach(fileObj => {
        updateFileStatus(fileObj.id, 'uploading', 25);
      });

      const result = await apiService.bulkUploadResumes(files);
      
      // The backend returns an array directly, not wrapped in a results object
      const results = Array.isArray(result) ? result : [];
      
      // Update files based on their actual status - only set processing for files that are actually processing
      fileObjects.forEach((fileObj, index) => {
        const uploadResult = results[index];
        if (uploadResult && uploadResult.status === 'processing') {
          // Only the first file should show processing initially, others are queued
          if (index === 0) {
            updateFileStatus(fileObj.id, 'processing', 50);
          } else {
            updateFileStatus(fileObj.id, 'processing', 0); // Queued - 0% progress
          }
        } else {
          updateFileStatus(fileObj.id, 'failed', 0, uploadResult?.message || 'Upload failed');
        }
      });

      // Poll each resume for completion
      const pollPromises = results.map((uploadResult, index) => {
        if (uploadResult.status === 'processing' && uploadResult.resume_id) {
          return pollResumeStatus(uploadResult.resume_id, fileObjects[index].id, [files[index]], index);
        } else {
          updateFileStatus(fileObjects[index].id, 'failed', 0, uploadResult.message || 'Upload failed');
          return Promise.resolve();
        }
      });

      await Promise.all(pollPromises);
      
      // Call onUploadComplete with the results
      onUploadComplete?.(results.map(r => ({
        resume_id: r.resume_id,
        status: r.status as any,
        processing_time: r.processing_time,
        message: r.message
      })), files);
      
    } catch (error: any) {
      fileObjects.forEach(fileObj => {
        updateFileStatus(fileObj.id, 'failed', 0, error.message);
      });
      onUploadError?.(error.message);
    }
  };

  const pollResumeStatus = async (resumeId: string, fileId: string, files: File[], index: number = 0) => {
    const maxAttempts = 1800; // 30 minutes max (1800 seconds)
    let attempts = 0;
    let hasStartedProcessing = false;

    const poll = async (): Promise<void> => {
      try {
        const resume = await apiService.getResumeStatus(resumeId);
        
        // Map backend status to frontend status
        const statusString = String(resume.status);
        
        // Check if this resume has started processing (not just queued)
        if ((statusString === 'processing' || statusString === 'processed') && !hasStartedProcessing) {
          hasStartedProcessing = true;
          updateFileStatus(fileId, 'processing', 50); // Now actually processing
        }
        
        if (statusString === 'processed') {
          updateFileStatus(fileId, 'completed', 100);
          onUploadComplete?.([{
            resume_id: resumeId,
            status: 'completed' as any,
            processing_time: resume.processing_time || 0,
            message: 'Resume processed successfully'
          }], files);
        } else if (statusString === 'error') {
          updateFileStatus(fileId, 'failed', 0, (resume as any).error || 'Processing failed');
          onUploadComplete?.([{
            resume_id: resumeId,
            status: 'failed' as any,
            processing_time: resume.processing_time || 0,
            message: (resume as any).error || 'Processing failed'
          }], files);
        } else if (attempts < maxAttempts) {
          attempts++;
          
          // Update progress based on whether it's actually processing or just queued
          if (hasStartedProcessing) {
            updateFileStatus(fileId, 'processing', Math.min(50 + (attempts * 0.5), 99)); // Gradual progress
          } else {
            // Still queued - keep at 0% but show processing status
            updateFileStatus(fileId, 'processing', 0);
          }
          
          setTimeout(poll, 1000); // Poll every second
        } else {
          updateFileStatus(fileId, 'failed', 0, 'Processing timeout');
          onUploadComplete?.([{
            resume_id: resumeId,
            status: 'failed' as any,
            processing_time: 0,
            message: 'Processing timeout'
          }], files);
        }
      } catch (error: any) {
        updateFileStatus(fileId, 'failed', 0, error.message);
        onUploadComplete?.([{
          resume_id: resumeId,
          status: 'failed' as any,
          processing_time: 0,
          message: error.message
        }], files);
      }
    };

    await poll();
  };

  const updateFileStatus = (
    fileId: string, 
    status: UploadedFile['status'], 
    progress: number, 
    error?: string
  ) => {
    setUploadedFiles(prev => prev.map(file => 
      file.id === fileId 
        ? { ...file, status, progress, error }
        : file
    ));
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const clearAll = () => {
    setUploadedFiles([]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles, rejectedFiles) => {
      console.log('=== DROP EVENT TRIGGERED ===');
      console.log('Accepted files:', acceptedFiles);
      console.log('Rejected files:', rejectedFiles);
      
      if (acceptedFiles.length > 0) {
        onDrop(acceptedFiles);
      }
    },
    maxFiles,
    disabled: isUploading
  });

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'uploading':
      case 'processing':
        return (
          <svg className="animate-spin h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        );
      case 'completed':
        return (
          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case 'failed':
        return (
          <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getStatusColor = (status: UploadedFile['status']) => {
    switch (status) {
      case 'uploading':
      case 'processing':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div className="w-full">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        onDragEnter={(e) => {
          e.preventDefault();
          console.log('HTML5 dragenter event');
        }}
        onDragOver={(e) => {
          e.preventDefault();
          console.log('HTML5 dragover event');
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          console.log('HTML5 dragleave event');
        }}
        onDrop={(e) => {
          e.preventDefault();
          console.log('HTML5 drop event', e.dataTransfer?.files);
          const files = Array.from(e.dataTransfer?.files || []);
          if (files.length > 0) {
            console.log('Files dropped via HTML5:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
            onDrop(files);
          }
        }}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="space-y-4">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {isDragActive ? 'Drop files here' : 'Upload resumes'}
            </p>
            <p className="text-sm text-gray-500">
              Drag and drop files here, or click to select
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Supports PDF, DOC, DOCX, TXT, and images • Max {maxFiles} files
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Try clicking here to select files if drag and drop doesn't work
            </p>
          </div>
        </div>
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Uploaded Files ({uploadedFiles.length})
            </h3>
            {uploadedFiles.length > 0 && !isUploading && (
              <button
                onClick={clearAll}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            )}
          </div>
          
          <div className="space-y-3">
            {uploadedFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
              >
                <div className="flex items-center space-x-3 flex-1">
                  <div className="flex-shrink-0">
                    {getStatusIcon(file.status)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {file.error && (
                      <p className="text-xs text-red-600 mt-1">
                        {file.error}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        file.status === 'completed' ? 'bg-green-100 text-green-800' :
                        file.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {file.status === 'uploading' ? 'Uploading' :
                         file.status === 'processing' ? 'Processing' :
                         file.status === 'completed' ? 'Completed' :
                         'Failed'}
                      </span>
                      
                      {file.status !== 'completed' && file.status !== 'failed' && (
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${getStatusColor(file.status)}`}
                            style={{ width: `${file.progress}%` }}
                          ></div>
                        </div>
                      )}
                      
                      {(file.status === 'completed' || file.status === 'failed') && (
                        <button
                          onClick={() => removeFile(file.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeUploadDropzone; 