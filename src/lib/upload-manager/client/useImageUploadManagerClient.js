'use client';

import { useState, useCallback, useEffect } from 'react';

/**
 * Enhanced Image Manager Hook for Multi-Image Gallery & Media Library
 * Handles:
 * - Local file uploads with previews (auto revoking object URLs)
 * - Server library selection
 * - Existing server images management (delete / reorder)
 * - Duplicate filename checks (with object/string normalization & safety guards)
 * - Automatic FormData construction
 */
export const useImageManager = (options = {}) => {
  const { checkDuplicates = true } = options;

  // Existing image URLs loaded from database (strings or image objects)
  const [existingImages, setExistingImages] = useState([]);

  // Newly selected File objects from user device
  const [newImageFiles, setNewImageFiles] = useState([]);

  // Blob preview URLs generated for new files
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  // Available media assets fetched from server library
  const [allLibraryImages, setAllLibraryImagesState] = useState([]);

  // Warnings when attempting to upload duplicate files
  const [duplicateWarnings, setDuplicateWarnings] = useState([]);

  /**
   * Safe setter for allLibraryImages to guarantee array structure
   * Handles raw responses like { items: [] }, { data: [] } or []
   */
  const setAllLibraryImages = useCallback((data) => {
    if (Array.isArray(data)) {
      setAllLibraryImagesState(data);
    } else if (data && typeof data === 'object') {
      const extracted =
        (Array.isArray(data.items) && data.items) ||
        (Array.isArray(data.data) && data.data) ||
        (Array.isArray(data.images) && data.images) ||
        [];
      setAllLibraryImagesState(extracted);
    } else {
      setAllLibraryImagesState([]);
    }
  }, []);

  // Cleanup object URLs on unmount to prevent browser memory leaks
  useEffect(() => {
    return () => {
      newImagePreviews.forEach((url) => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [newImagePreviews]);

  /**
   * Handle file selection from local device
   */
  const handleNewImageChange = useCallback(
    (e) => {
      const files = Array.from(e?.target?.files || []);
      if (!files.length) return;

      const duplicates = [];
      const validFiles = [];

      // Guarantee safe array even if state was polluted
      const safeLibrary = Array.isArray(allLibraryImages) ? allLibraryImages : [];
      const safeCurrentFiles = Array.isArray(newImageFiles) ? newImageFiles : [];

      files.forEach((file) => {
        if (!file || !file.name) return;

        // Check against server library
        const existsInLibrary = safeLibrary.some((img) => {
          if (!img) return false;
          if (typeof img === 'string') return img.includes(file.name);
          if (typeof img === 'object') {
            const pathOrName = img.url || img.path || img.name || img.filename || '';
            return typeof pathOrName === 'string' && pathOrName.includes(file.name);
          }
          return false;
        });

        // Check against currently staged files
        const existsInCurrent = safeCurrentFiles.some((f) => f?.name === file.name);

        if (checkDuplicates && (existsInLibrary || existsInCurrent)) {
          duplicates.push(file.name);
        } else {
          validFiles.push(file);
        }
      });

      if (duplicates.length > 0) {
        setDuplicateWarnings(duplicates);
      }

      if (validFiles.length > 0) {
        const generatedPreviews = validFiles.map((file) => URL.createObjectURL(file));
        setNewImageFiles((prev) => [...prev, ...validFiles]);
        setNewImagePreviews((prev) => [...prev, ...generatedPreviews]);
      }

      // Reset input value so the exact same file can be re-selected if removed
      if (e?.target) {
        e.target.value = '';
      }
    },
    [allLibraryImages, newImageFiles, checkDuplicates]
  );

  /**
   * Check if image path is already attached
   */
  const isImageSelected = useCallback(
    (path) => {
      if (!Array.isArray(existingImages)) return false;
      return existingImages.some((item) => {
        if (typeof item === 'string') return item === path;
        if (item && typeof item === 'object') {
          return (item.url || item.path || item._id) === path;
        }
        return false;
      });
    },
    [existingImages]
  );

  /**
   * Add image path selected from media library
   */
  const addFromLibrary = useCallback(
    (path) => {
      if (!path) return;
      if (!isImageSelected(path)) {
        setExistingImages((prev) => [...(Array.isArray(prev) ? prev : []), path]);
      }
    },
    [isImageSelected]
  );

  /**
   * Remove image from selection
   */
  const removeImage = useCallback(
    (index, type) => {
      if (type === 'existing') {
        setExistingImages((prev) =>
          Array.isArray(prev) ? prev.filter((_, i) => i !== index) : []
        );
      } else {
        // Revoke memory allocation for revoked preview
        const urlToRevoke = newImagePreviews[index];
        if (typeof urlToRevoke === 'string' && urlToRevoke.startsWith('blob:')) {
          URL.revokeObjectURL(urlToRevoke);
        }

        setNewImageFiles((prev) =>
          Array.isArray(prev) ? prev.filter((_, i) => i !== index) : []
        );
        setNewImagePreviews((prev) =>
          Array.isArray(prev) ? prev.filter((_, i) => i !== index) : []
        );
      }
    },
    [newImagePreviews]
  );

  /**
   * Reorder existing images (e.g., promote to primary thumbnail)
   */
  const reorderExisting = useCallback((fromIndex, toIndex) => {
    setExistingImages((prev) => {
      if (!Array.isArray(prev)) return [];
      const updated = [...prev];
      if (fromIndex < 0 || fromIndex >= updated.length) return updated;
      const [movedItem] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, movedItem);
      return updated;
    });
  }, []);

  /**
   * Clear warnings banner
   */
  const clearDuplicateWarnings = useCallback(() => {
    setDuplicateWarnings([]);
  }, []);

  /**
   * Reset all selections
   */
  const resetImages = useCallback(() => {
    newImagePreviews.forEach((url) => {
      if (typeof url === 'string' && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    setExistingImages([]);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setDuplicateWarnings([]);
  }, [newImagePreviews]);

  /**
   * Append all images and files to an existing FormData object
   */
  const preparePayload = useCallback(
    (formData) => {
      if (!(formData instanceof FormData)) return;

      // Append newly uploaded binary files
      if (Array.isArray(newImageFiles)) {
        newImageFiles.forEach((file) => {
          if (file instanceof File || file instanceof Blob) {
            formData.append('images', file);
          }
        });
      }

      // Append preserved server image URLs
      if (Array.isArray(existingImages)) {
        formData.append('existingImages', JSON.stringify(existingImages));
      }
    },
    [newImageFiles, existingImages]
  );

  return {
    existingImages,
    setExistingImages,
    newImageFiles,
    newImagePreviews,
    allLibraryImages,
    setAllLibraryImages,
    duplicateWarnings,
    handleNewImageChange,
    isImageSelected,
    addFromLibrary,
    removeImage,
    reorderExisting,
    clearDuplicateWarnings,
    resetImages,
    preparePayload,
  };
};

export default useImageManager;
