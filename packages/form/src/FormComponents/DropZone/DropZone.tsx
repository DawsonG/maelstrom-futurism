import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import {
  container,
  dropZone,
  dropZonePrompt,
  dropZoneHint,
  fileList,
  fileItem,
  thumbnail,
  fileIcon,
  fileMeta,
  fileName,
  fileSize,
  removeButton,
  helpText as helpTextCss,
  errorText,
} from './styles';
import { isAccepted } from './accept';

export interface DropZoneProps {
  /** A unique (in form) field name (Required) */
  name: string;

  /** The label to display above the drop zone. Leave blank to hide. */
  label?: string;

  /** Help text displayed below the field */
  helpText?: string;

  /** Allow selecting/dropping more than one file */
  multiple?: boolean;

  /** Require a file before the form can be submitted */
  required?: boolean;

  /** The file input's `accept` attribute. It's also checked for dropped files, and for files chosen
   *  in the picker with its "All files" option. */
  accept?: string;

  /** Maximum size (in bytes) allowed per file. Files over this size are rejected. */
  maxSize?: number;

  /** Called whenever the selected file list changes, with the full current list */
  onChange?: (files: File[]) => void;

  /** Called with a human-readable message when a file is rejected (over `maxSize`, or not matching `accept`) */
  onError?: (message: string) => void;

  /** className applied to the outer container */
  className?: string;
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const extensionOf = (fileName: string): string => {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
};

interface TrackedFile {
  id: number;
  file: File;
  previewUrl: string | null;
}

let nextFileId = 0;

const DropZone = ({
  name,
  label,
  helpText,
  multiple,
  required,
  accept,
  maxSize,
  onChange,
  onError,
  className,
}: DropZoneProps) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [files, setFiles] = useState<TrackedFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filesRef = useRef(files);
  filesRef.current = files;

  // Puts the chosen files in the file input, so a native form post sends them and `required` sees them.
  const syncInput = (tracked: TrackedFile[]) => {
    const input = inputRef.current;
    if (!input) return;
    if (typeof DataTransfer === 'undefined') {
      input.value = '';
      return;
    }
    const transfer = new DataTransfer();
    for (const { file } of tracked) transfer.items.add(file);
    input.files = transfer.files;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: `syncInput` only reads the ref.
  useEffect(() => syncInput(files), [files]);

  useEffect(
    () => () => {
      filesRef.current.forEach(f => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    },
    [],
  );

  const addFiles = (incoming: File[]) => {
    const accepted: TrackedFile[] = [];

    let lastError: string | null = null;
    const reject = (message: string) => {
      lastError = message;
      onError?.(message);
    };

    for (const file of incoming) {
      if (!multiple && accepted.length > 0) break;

      if (!isAccepted(file, accept)) {
        reject(`"${file.name}" is not an accepted file type`);
        continue;
      }

      if (typeof maxSize === 'number' && file.size > maxSize) {
        reject(`"${file.name}" exceeds the maximum size of ${formatSize(maxSize)}`);
        continue;
      }

      accepted.push({
        id: nextFileId++,
        file,
        previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      });
    }

    setError(lastError);
    if (accepted.length === 0) return;

    const next = multiple ? [...files, ...accepted] : accepted;

    if (!multiple) {
      files.forEach(f => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    }

    setFiles(next);
    onChange?.(next.map(f => f.file));
  };

  const handleInputChange: React.ChangeEventHandler<HTMLInputElement> = e => {
    const picked = Array.from(e.target.files ?? []);
    // Restores the input when the picker was cancelled or every file is rejected.
    syncInput(files);
    if (picked.length > 0) addFiles(picked);
  };

  const handleDrop: React.DragEventHandler<HTMLDivElement> = e => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) addFiles(Array.from(e.dataTransfer.files));
  };

  const handleDragEnter: React.DragEventHandler<HTMLDivElement> = e => {
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragActive(true);
  };

  const handleDragOver: React.DragEventHandler<HTMLDivElement> = e => {
    e.preventDefault();
  };

  // Moving between the zone's own elements fires a leave for each, so only the last leave counts.
  const handleDragLeave: React.DragEventHandler<HTMLDivElement> = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragActive(false);
  };

  const handleRemove = (index: number) => {
    const target = files[index];
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);

    const next = files.filter((_, i) => i !== index);
    setFiles(next);
    onChange?.(next.map(f => f.file));
  };

  return (
    <div css={container} className={className}>
      {label && <label htmlFor={inputId}>{label}</label>}

      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/noNoninteractiveElementInteractions: dropping is a mouse shortcut; the file input inside is the keyboard path. */}
      <div
        css={dropZone(isDragActive, !!error)}
        onDrop={handleDrop}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <span css={dropZonePrompt}>
          {isDragActive ? 'Drop files here' : 'Drag & drop files here, or click to browse'}
        </span>
        {accept && <span css={dropZoneHint}>{accept}</span>}
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="file"
          multiple={multiple}
          required={required}
          accept={accept}
          onChange={handleInputChange}
        />
      </div>

      {files.length > 0 && (
        <ul css={fileList}>
          {files.map((f, index) => (
            <li key={f.id} css={fileItem}>
              {f.previewUrl ? (
                <img css={thumbnail} src={f.previewUrl} alt={f.file.name} />
              ) : (
                <span css={fileIcon}>{extensionOf(f.file.name) || 'file'}</span>
              )}
              <span css={fileMeta}>
                <span css={fileName}>{f.file.name}</span>
                <span css={fileSize}>{formatSize(f.file.size)}</span>
              </span>
              <button
                type="button"
                css={removeButton}
                aria-label={`Remove ${f.file.name}`}
                onClick={e => {
                  e.stopPropagation();
                  handleRemove(index);
                }}
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <span css={errorText}>{error}</span>}
      {helpText && !error && <span css={helpTextCss}>{helpText}</span>}
    </div>
  );
};

export default DropZone;
