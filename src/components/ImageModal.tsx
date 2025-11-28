import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Trash2, Edit2, Check, Loader2 } from "lucide-react";

interface ImageModalProps {
  imageId: Id<"images">;
  onClose: () => void;
}

export function ImageModal({ imageId, onClose }: ImageModalProps) {
  const image = useQuery(api.images.getImage, { id: imageId });
  const isAdmin = useQuery(api.auth.isAdmin);
  const deleteImage = useMutation(api.images.deleteImage);
  const updateTitle = useMutation(api.images.updateImageTitle);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (image) {
      setEditTitle(image.customTitle || image.title);
    }
  }, [image]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Delete" && isAdmin && !showDeleteConfirm) {
        setShowDeleteConfirm(true);
      }
      if (e.key === "Escape") {
        if (showDeleteConfirm) {
          setShowDeleteConfirm(false);
        } else if (isEditing) {
          setIsEditing(false);
          setEditTitle(image?.customTitle || image?.title || "");
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isAdmin, showDeleteConfirm, isEditing, image, onClose]);

  const handleDelete = async () => {
    try {
      await deleteImage({ id: imageId });
      toast.success("DATA_PURGED");
      onClose();
    } catch (error) {
      toast.error("ERROR: PURGE_FAILED");
    }
  };

  const handleSaveTitle = async () => {
    if (!editTitle.trim()) return;

    try {
      await updateTitle({ id: imageId, customTitle: editTitle.trim() });
      setIsEditing(false);
      toast.success("METADATA_UPDATED");
    } catch (error) {
      toast.error("ERROR: UPDATE_FAILED");
    }
  };

  if (!image) {
    return (
      <div className="fixed inset-0 bg-[var(--bg-void)]/90 backdrop-blur-md z-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[var(--text-stark)] animate-spin" />
      </div>
    );
  }

  if (!image.url) {
    onClose();
    return null;
  }

  const displayTitle = image.customTitle || image.title;
  const date = new Date(image.uploadDate);

  return (
    <div
      className="fixed inset-0 bg-[var(--bg-void)]/95 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono"
    >
      {/* Container */}
      <div className="relative max-w-5xl w-full flex flex-col items-center">
        {/* Admin Controls */}
        {isAdmin && (
          <div
            className="absolute top-0 right-0 z-10 flex gap-4"
          >
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-2 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-stark)] hover:border-[var(--text-stark)] transition-colors"
              title="EDIT_METADATA"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-red-500 hover:border-red-500 transition-colors"
              title="PURGE_DATA"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-0 left-0 z-10 p-2 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-stark)] hover:border-[var(--text-stark)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image Display */}
        <div className="relative group mb-8 flex justify-center">
          <div className="relative inline-block bg-[#0a0a0a] border border-[var(--border-subtle)] p-4">
            <img
              src={image.url}
              alt={displayTitle}
              className="max-w-full max-h-[70vh] w-auto h-auto object-contain"
            />
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[var(--text-stark)]" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[var(--text-stark)]" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[var(--text-stark)]" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[var(--text-stark)]" />
          </div>
        </div>

        {/* Metadata */}
        <div
          className="text-center w-full max-w-2xl"
        >
          {isEditing ? (
            <div className="flex gap-4 items-center justify-center mb-4">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="text-xl font-bold text-[var(--text-stark)] bg-transparent border-b border-[var(--text-stark)] outline-none text-center tracking-widest uppercase w-full"
                autoFocus
                onKeyPress={(e) => e.key === "Enter" && handleSaveTitle()}
              />
              <button
                onClick={handleSaveTitle}
                className="p-2 text-[var(--text-stark)] hover:text-green-400 transition-colors"
              >
                <Check className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditTitle(image.customTitle || image.title);
                }}
                className="p-2 text-[var(--text-muted)] hover:text-red-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <h2 className="text-2xl font-bold text-[var(--text-stark)] mb-2 tracking-widest uppercase">
              {displayTitle}
            </h2>
          )}

          <div className="flex items-center justify-center gap-4 text-xs text-[var(--text-muted)] tracking-widest uppercase">
            <span>[ DATE: {date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase()} ]</span>
            <span>[ ID: {imageId.slice(-8)} ]</span>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-[var(--bg-void)]/95 flex items-center justify-center z-50">
            <div className="border border-red-900/50 bg-[#1a0505] p-8 max-w-sm w-full text-center">
              <h3 className="text-lg font-bold text-red-500 mb-4 tracking-widest uppercase">Confirm_Purge</h3>
              <p className="text-[var(--text-muted)] mb-8 text-xs tracking-wider">
                This action is irreversible. Data will be lost forever.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-stark)] transition-colors text-xs tracking-widest uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 bg-red-900/20 border border-red-900 text-red-500 hover:bg-red-900/40 transition-colors text-xs tracking-widest uppercase"
                >
                  Purge
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
