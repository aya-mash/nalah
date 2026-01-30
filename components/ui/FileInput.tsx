import React, { useRef } from 'react';

interface FileInputProps {
  label: string;
  id: string;
  accept?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  file?: File | null;
  required?: boolean;
  helperText?: string;
}

export function FileInput({
  label,
  id,
  accept = 'image/*',
  onChange,
  error,
  file,
  required = false,
  helperText,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-semibold text-[#0B0B0B] mb-2.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          ref={inputRef}
          type="file"
          id={id}
          accept={accept}
          onChange={onChange}
          className="hidden"
        />
        
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`
            w-full px-5 py-4
            border-2 border-dashed rounded-xl 
            text-left
            transition-all duration-300
            hover:border-[#F2C94C] hover:bg-yellow-50
            focus:outline-none focus:ring-2 focus:ring-[#F2C94C] focus:ring-offset-2
            ${error ? 'border-red-400 bg-red-50' : file ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white'}
          `.trim()}
        >
          <div className="flex items-center gap-4">
            <div className={`
              w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
              ${error ? 'bg-red-100' : file ? 'bg-green-100' : 'bg-gray-100'}
            `}>
              {file ? (
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              {file ? (
                <>
                  <p className="text-sm font-semibold text-[#0B0B0B] truncate">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{(file.size / 1024).toFixed(2)} KB</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-gray-700">Choose a file or drag and drop</p>
                  <p className="text-xs text-gray-500 mt-0.5">PNG, JPG, JPEG up to 5MB</p>
                </>
              )}
            </div>
            
            <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5 animate-fade-in">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}
