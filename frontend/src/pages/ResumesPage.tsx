import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Check, AlertCircle } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import { resumeApi } from '../services/api';

interface UploadedFile {
  name: string;
  status: 'uploading' | 'success' | 'error';
  message?: string;
}

export default function ResumesPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setIsUploading(true);
    const fileStatuses = acceptedFiles.map((f) => ({
      name: f.name,
      status: 'uploading' as const,
    }));
    setUploadedFiles((prev) => [...prev, ...fileStatuses]);

    try {
      await resumeApi.bulkUpload(acceptedFiles);
      setUploadedFiles((prev) =>
        prev.map((f) =>
          fileStatuses.find((fs) => fs.name === f.name)
            ? { ...f, status: 'success' as const, message: 'Uploaded successfully' }
            : f
        )
      );
    } catch {
      setUploadedFiles((prev) =>
        prev.map((f) =>
          fileStatuses.find((fs) => fs.name === f.name)
            ? { ...f, status: 'error' as const, message: 'Upload failed' }
            : f
        )
      );
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 50 * 1024 * 1024,
    multiple: true,
  });

  return (
    <div>
      <Header title="Resume Management" />
      <div className="p-6 space-y-6">
        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
            isDragActive
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-300 bg-white hover:border-primary-400 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className={`mx-auto h-12 w-12 ${isDragActive ? 'text-primary-500' : 'text-gray-400'}`} />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            {isDragActive ? 'Drop files here' : 'Upload Resumes'}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Drag and drop PDF or DOCX files, or click to browse
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Supports bulk upload. Max 50MB per file.
          </p>
          <Button variant="outline" className="mt-4" type="button">
            <Upload className="mr-2 h-4 w-4" />
            Browse Files
          </Button>
        </div>

        {/* Upload Progress */}
        {uploadedFiles.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="mb-4 font-semibold text-gray-900">
              Uploaded Files ({uploadedFiles.length})
            </h3>
            <div className="space-y-2">
              {uploadedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <span className="flex-1 text-sm text-gray-900">{file.name}</span>
                  {file.status === 'uploading' && (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
                  )}
                  {file.status === 'success' && <Check className="h-5 w-5 text-green-500" />}
                  {file.status === 'error' && <AlertCircle className="h-5 w-5 text-red-500" />}
                  {file.message && (
                    <span className={`text-xs ${file.status === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                      {file.message}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {!isUploading && (
              <Button variant="ghost" size="sm" className="mt-3" onClick={() => setUploadedFiles([])}>
                Clear list
              </Button>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-3 font-semibold text-gray-900">Resume Processing</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-blue-50 p-4">
              <h4 className="font-medium text-blue-900">1. Upload</h4>
              <p className="mt-1 text-sm text-blue-700">Upload PDF or DOCX resume files via drag-and-drop or file browser</p>
            </div>
            <div className="rounded-lg bg-purple-50 p-4">
              <h4 className="font-medium text-purple-900">2. AI Parsing</h4>
              <p className="mt-1 text-sm text-purple-700">AI automatically extracts structured data: skills, experience, education</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4">
              <h4 className="font-medium text-green-900">3. Database</h4>
              <p className="mt-1 text-sm text-green-700">Parsed data is stored and candidates are created or merged with existing records</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
