import { useState } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ImageUploader({ label = 'Foto Gambar', currentImage, onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = res.data?.data?.url;
      if (imageUrl && onUploadSuccess) {
        onUploadSuccess(imageUrl);
        toast.success('Foto berhasil diunggah!');
      }
    } catch (error) {
      toast.error('Gagal mengunggah foto (maks. 10 MB)');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {currentImage && (
        <img
          src={currentImage}
          alt="Preview"
          className="h-28 w-28 object-cover rounded-xl border border-gray-200 shadow-sm"
        />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
        className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-500 file:text-white file:font-semibold hover:file:bg-orange-600 cursor-pointer"
      />
      <input
        type="url"
        value={currentImage || ''}
        onChange={(e) => onUploadSuccess && onUploadSuccess(e.target.value)}
        placeholder="Atau tempel link gambar https://..."
        className="input text-xs"
      />
      {uploading && <p className="text-xs text-orange-600 font-medium">Sedang mengunggah ke cloud...</p>}
    </div>
  );
}
