import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Configure pdfjs worker to avoid bundler issues
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  uploadProgress?: number;
  error?: string | null;
  success?: boolean;
  onReset?: () => void;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  onFileSelect,
  uploadProgress = 0,
  error = null,
  success = false,
  onReset,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayError = error || localError;

  // Clear states when file is reset
  useEffect(() => {
    if (!success && !error && !uploadProgress) {
      setSelectedFile(null);
      setThumbnailUrl(null);
      setLocalError(null);
    }
  }, [success, error, uploadProgress]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSetFile = async (file: File) => {
    setLocalError(null);
    setThumbnailUrl(null);

    // Validate type (PDF only)
    if (file.type !== 'application/pdf') {
      setLocalError('Invalid file type. Only PDF documents are supported.');
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setLocalError('File is too large. Maximum size allowed is 5MB.');
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);

    // Try rendering PDF thumbnail
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);

      const viewport = page.getViewport({ scale: 0.5 });
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (context) {
          await page.render({ canvasContext: context, viewport } as any).promise;
          const dataUrl = canvas.toDataURL();
          setThumbnailUrl(dataUrl);
        }
      }
    } catch (err) {
      console.warn('Could not generate PDF thumbnail', err);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full">
      {/* Hidden canvas for PDF thumbnail rendering */}
      <canvas ref={canvasRef} className="hidden" />

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".pdf,application/pdf"
        onChange={handleChange}
        id="pdf-upload-input"
        aria-label="Upload resume PDF"
      />

      <motion.div
        role="button"
        tabIndex={0}
        onClick={onButtonClick}
        onKeyDown={(e) => e.key === 'Enter' && onButtonClick()}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`w-full min-h-[220px] rounded-2xl border-2 border-dashed p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${
          dragActive
            ? 'border-accent bg-accent/5 shadow-inner'
            : selectedFile
            ? 'border-success bg-success/5'
            : 'border-surface-border bg-surface-raised/40 hover:border-primary/50'
        }`}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <AnimatePresence mode="wait">
          {!selectedFile && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-text-secondary" />
              </div>
              <p className="text-text-primary font-semibold mb-1">
                Drag and drop your PDF here
              </p>
              <p className="text-text-muted text-xs">
                or click to browse from device (max 5MB)
              </p>
            </motion.div>
          )}

          {selectedFile && (
            <motion.div
              key="selected"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full text-center flex flex-col items-center"
            >
              {thumbnailUrl ? (
                <div className="relative mb-3 border border-white/10 rounded-lg overflow-hidden shadow-md max-w-[80px]">
                  <img src={thumbnailUrl} alt="PDF preview" className="w-full h-auto" />
                </div>
              ) : (
                <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3">
                  <FileText className="w-6 h-6 text-accent" />
                </div>
              )}

              <p className="text-text-primary text-sm font-semibold truncate max-w-xs mb-1">
                {selectedFile.name}
              </p>
              <p className="text-text-muted text-xs font-mono mb-3">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>

              {/* Progress Bar */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="w-full max-w-xs bg-bg-tertiary h-2 rounded-full overflow-hidden mb-3 border border-surface-border">
                  <motion.div
                    className="bg-gradient-to-r from-primary to-accent h-full"
                    initial={{ width: '0%' }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
              )}

              {success && (
                <div className="flex items-center space-x-1.5 text-success text-xs font-semibold mb-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Upload Completed Successfully!</span>
                </div>
              )}

              {displayError && (
                <div className="flex items-center space-x-1.5 text-danger text-xs font-semibold mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{displayError}</span>
                </div>
              )}

              {(success || displayError) && onReset && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onReset();
                  }}
                  className="mt-2 py-1 px-3 bg-white/5 border border-white/10 rounded-lg text-xs flex items-center space-x-1 hover:bg-white/10 text-text-primary"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Choose Another File</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
