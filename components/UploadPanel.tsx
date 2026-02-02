import { useState } from "react";
import classNames from "classnames";
import type { AnalysisSummary } from "../types";

interface UploadPanelProps {
  onAnalyzed: (summary: AnalysisSummary) => void;
}

export function UploadPanel({ onAnalyzed }: UploadPanelProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files).filter((file) =>
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
    );
    setSelectedFiles((prev) => [...prev, ...fileArray]);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFileSelect(event.dataTransfer.files);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedFiles.length === 0) return;
    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Failed to analyze documents.");
      }

      const payload = (await response.json()) as { summary: AnalysisSummary };
      onAnalyzed(payload.summary);
      setSelectedFiles([]);
    } catch (uploadError) {
      if (uploadError instanceof Error) {
        setError(uploadError.message);
      } else {
        setError("Something went wrong while analyzing the PDFs.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, fileIndex) => fileIndex !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={classNames(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition",
          isDragging
            ? "border-blue-500 bg-blue-50 text-blue-700"
            : "border-slate-300 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-600"
        )}
      >
        <input
          type="file"
          multiple
          accept="application/pdf"
          className="hidden"
          onChange={(event) => handleFileSelect(event.target.files)}
        />
        <span className="text-lg font-semibold">Drop PDFs here</span>
        <span className="mt-1 text-sm text-slate-500">or click to browse files</span>
        <span className="mt-4 text-xs text-slate-400">
          Large files are supported. Multiple documents welcome.
        </span>
      </label>

      {selectedFiles.length > 0 && (
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <div className="mb-2 text-sm font-semibold text-slate-700">Files selected</div>
          <ul className="space-y-1 text-sm text-slate-600">
            {selectedFiles.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center justify-between">
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={selectedFiles.length === 0 || isUploading}
        className={classNames(
          "w-full rounded-md px-4 py-2 text-center text-sm font-medium text-white shadow-sm transition",
          isUploading || selectedFiles.length === 0
            ? "cursor-not-allowed bg-slate-400"
            : "bg-blue-600 hover:bg-blue-500"
        )}
      >
        {isUploading ? "Analyzing…" : "Analyze Documents"}
      </button>
    </form>
  );
}
