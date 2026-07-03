import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export default function DashboardListPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [newName, setNewName] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: dashboards, isLoading } = useQuery({
    queryKey: ['dashboards', projectId],
    queryFn: () => api.get(`/dashboards/${projectId}`).then((r) => r.data),
    enabled: !!projectId,
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => api.post('/dashboards', { projectId, name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboards', projectId] });
      setNewName('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/dashboards/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboards', projectId] }),
  });

  if (isLoading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <button
        onClick={() => navigate('/projects')}
        className="text-blue-600 hover:text-blue-800 text-sm mb-4"
      >
        &larr; Back to Projects
      </button>
      <h1 className="text-2xl font-bold mb-6">Dashboards</h1>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New dashboard name"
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
        {dashboards?.map((d: any) => (
          <div key={d.id} className="bg-white rounded-lg shadow border border-gray-200 p-5">
            <h2 className="text-lg font-semibold mb-2">{d.name}</h2>
            <p className="text-sm text-gray-500 mb-4">
              Updated {new Date(d.updatedAt).toLocaleDateString()}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/dashboards/${d.id}`)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                Open
              </button>
              <button
                onClick={() => deleteMutation.mutate(d.id)}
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
