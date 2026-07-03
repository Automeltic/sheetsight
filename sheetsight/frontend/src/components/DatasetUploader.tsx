import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

interface DatasetUploaderProps {
  projectId: string;
  onUploaded: (datasetId: string) => void;
}

export default function DatasetUploader({ projectId, onUploaded }: DatasetUploaderProps) {
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file || !name) throw new Error('Name and file required');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId);
      formData.append('name', name);
      return api.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((r) => r.data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
      onUploaded(data.id);
    },
  });

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 p-6 mb-6">
      <h3 className="font-semibold mb-4">Upload CSV Data</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dataset Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="e.g., Sales Data"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full"
          />
        </div>
        <button
          onClick={() => uploadMutation.mutate()}
          disabled={!name || !file || uploadMutation.isPending}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
        </button>
        {uploadMutation.isError && (
          <p className="text-red-600 text-sm">{(uploadMutation.error as any)?.response?.data?.error || 'Upload failed'}</p>
        )}
      </div>
    </div>
  );
}
