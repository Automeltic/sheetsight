import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export default function ProjectListPage() {
  const [newName, setNewName] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => api.post('/projects', { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setNewName('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/projects/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  if (isLoading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
      </div>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New project name"
          className="flex-1 border border-gray-300 rounded-md px-3 py-2"
        />
        <button
          onClick={() => newName && createMutation.mutate(newName)}
          disabled={!newName || createMutation.isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          Create
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects?.map((p: any) => (
          <div key={p.id} className="bg-white rounded-lg shadow border border-gray-200 p-5">
            <h2 className="text-lg font-semibold mb-2">{p.name}</h2>
            <p className="text-sm text-gray-500 mb-4">
              Created {new Date(p.createdAt).toLocaleDateString()}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/projects/${p.id}/dashboards`)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                View Dashboards
              </button>
              <button
                onClick={() => deleteMutation.mutate(p.id)}
                className="text-red-600 hover:text-red-800 text-sm ml-auto"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
