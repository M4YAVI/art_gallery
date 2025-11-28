import { useState, useRef } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { X, Upload, Image as ImageIcon, Sparkles, Loader2 } from "lucide-react";

interface UploadModalProps {
  onClose: () => void;
}

export function UploadModal({ onClose }: UploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateUploadUrl = useMutation(api.images.generateUploadUrl);
  const uploadImage = useMutation(api.images.uploadImage);
  const generateTitle = useAction(api.images.generateImageTitle);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("INVALID_FILE_TYPE: IMAGE_REQUIRED");
      return;
    }

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateTitle = async () => {
    if (!selectedFile) return;

    setIsGeneratingTitle(true);
    try {
      // First upload the file to get storage ID
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": selectedFile.type },
        body: selectedFile,
      });

      if (!result.ok) {
        throw new Error("Upload failed");
      }

      const { storageId } = await result.json();

      // Generate title using AI
      const generatedTitle = await generateTitle({ storageId });
      setTitle(generatedTitle);

      toast.success("METADATA_GENERATED");
    } catch (error) {
      console.error("Title generation failed:", error);
      toast.error("ERROR: GENERATION_FAILED");
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      toast.error("ERROR: MISSING_DATA");
      return;
    }

    setIsUploading(true);
    try {
      // Upload file
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": selectedFile.type },
        body: selectedFile,
      });

      if (!result.ok) {
        throw new Error("Upload failed");
      }

      const { storageId } = await result.json();

      // Save to database
      await uploadImage({
        storageId,
        title: title.trim(),
      });

      toast.success("UPLOAD_COMPLETE");
      onClose();
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("ERROR: UPLOAD_FAILED");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[var(--bg-void)]/90 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono">
      <div className="bg-[var(--bg-void)] border border-[var(--border-subtle)] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-8 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="text-xl font-bold text-[var(--text-stark)] tracking-widest uppercase">
              [ UPLOAD_INTERFACE ]
            </h2>
            <button
              onClick={onClose}
              className="text-[var(--text-muted)] hover:text-[var(--text-stark)] transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* File Upload Area */}
          <div className="mb-8">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            {!preview ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-64 border border-dashed border-[var(--border-subtle)] hover:border-[var(--text-stark)] transition-colors flex flex-col items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-stark)] group"
              >
                <Upload className="w-12 h-12 mb-4 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-sm tracking-widest uppercase">Select_Source_File</span>
              </button>
            ) : (
              <div className="relative border border-[var(--border-subtle)] p-2">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-64 object-cover img-noir"
                />
                <button
                  onClick={() => {
                    setPreview(null);
                    setSelectedFile(null);
                    setTitle("");
                  }}
                  className="absolute top-4 right-4 p-2 bg-[var(--bg-void)] border border-[var(--text-stark)] text-[var(--text-stark)] hover:bg-[var(--text-stark)] hover:text-[var(--bg-void)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Title Input */}
          <div className="mb-8">
            <label className="block text-xs font-bold text-[var(--text-muted)] mb-2 uppercase tracking-widest">
              File_Identifier
            </label>
            <div className="flex gap-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ENTER_TITLE..."
                className="flex-1 bg-transparent border-b border-[var(--border-subtle)] py-2 text-[var(--text-stark)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-stark)] transition-colors font-mono"
              />
              <button
                onClick={handleGenerateTitle}
                disabled={!selectedFile || isGeneratingTitle}
                className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--text-stark)] hover:text-[var(--text-stark)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs tracking-widest uppercase flex items-center gap-2"
              >
                {isGeneratingTitle ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>AI_GEN</span>
              </button>
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex gap-4 pt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--text-stark)] hover:text-[var(--text-stark)] transition-colors text-xs tracking-widest uppercase"
            >
              Abort
            </button>
            <button
              onClick={handleUpload}
              disabled={!selectedFile || !title.trim() || isUploading}
              className="flex-1 px-6 py-3 bg-[var(--text-stark)] text-[var(--bg-void)] hover:bg-transparent hover:text-[var(--text-stark)] hover:border hover:border-[var(--text-stark)] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs tracking-widest uppercase font-bold flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                "Execute_Upload"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
