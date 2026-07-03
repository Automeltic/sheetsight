import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import api from '../services/api';
import ChartComponent from '../components/ChartComponent';
import DatasetUploader from '../components/DatasetUploader';
import { useState } from 'react';

export default function DashboardViewPage() {
  const { dashboardId } = useParams<{ dashboardId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showUpload, setShowUpload] = useState(false);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard', dashboardId],
    queryFn: () => api.get(`/dashboards/detail/${dashboardId}`).then((r) => r.data),
    enabled: !!dashboardId,
  });

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects').then((r) => r.data),
  });

  const updateLayoutMutation = useMutation({
    mutationFn: (layout: any) =>
      api.put(`/dashboards/${dashboardId}`, { layout }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] }),
  });

  const deleteChartMutation = useMutation({
    mutationFn: (chartId: string) => api.delete(`/charts/${chartId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] }),
  });

  const addChartMutation = useMutation({
    mutationFn: (chartData: any) => api.post('/charts', chartData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] }),
  });

  if (isLoading) return <div className="text-center py-8">Loading...</div>;
  if (!dashboard) return <div className="text-center py-8">Dashboard not found</div>;

  const project = projects?.find((p: any) => p.id === dashboard.projectId);
  const charts = dashboard.charts || [];
  const layout = (dashboard.layout?.length ? dashboard.layout : charts.map((c: any, i: number) => ({
    i: c.id,
    ...c.position,
  }))) as any[];

  const handleLayoutChange = (newLayout: any) => {
    updateLayoutMutation.mutate(newLayout);
  };

  const handleAddChart = (datasetId: string) => {
    addChartMutation.mutate({
      dashboardId,
      datasetId,
      title: 'New Chart',
      chartType: 'BAR',
      xField: '',
      yField: '',
      position: { x: 0, y: charts.length, w: 6, h: 4 },
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={() => navigate(`/projects/${dashboard.projectId}/dashboards`)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            &larr; Back to Dashboards
          </button>
          <h1 className="text-2xl font-bold mt-1">{dashboard.name}</h1>
          {project && <p className="text-sm text-gray-500">{project.name}</p>}
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          {showUpload ? 'Close' : 'Add Data'}
        </button>
      </div>

      {showUpload && (
        <DatasetUploader
          projectId={dashboard.projectId}
          onUploaded={(datasetId) => {
            handleAddChart(datasetId);
            setShowUpload(false);
          }}
        />
      )}

      {charts.length === 0 && !showUpload && (
        <div className="text-center py-16 bg-white rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">No charts yet. Add data to get started.</p>
        </div>
      )}

      <GridLayout
        className="layout"
        layout={layout}
        cols={12}
        rowHeight={100}
        width={1200}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".chart-header"
      >
        {charts.map((chart: any) => (
          <div key={chart.id} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="chart-header flex items-center justify-between px-4 py-2 bg-gray-50 border-b cursor-move">
              <h3 className="font-medium text-sm">{chart.title}</h3>
              <div className="flex gap-2">
                <select
                  value={chart.chartType}
                  onChange={(e) => {
                    api.put(`/charts/${chart.id}`, { chartType: e.target.value }).then(() =>
                      queryClient.invalidateQueries({ queryKey: ['dashboard', dashboardId] })
                    );
                  }}
                  className="text-xs border border-gray-300 rounded px-1 py-0.5"
                >
                  <option value="BAR">Bar</option>
                  <option value="LINE">Line</option>
                  <option value="PIE">Pie</option>
                  <option value="SCATTER">Scatter</option>
                  <option value="AREA">Area</option>
                </select>
                <button
                  onClick={() => deleteChartMutation.mutate(chart.id)}
                  className="text-red-500 hover:text-red-700 text-xs"
                >
                  &times;
                </button>
              </div>
            </div>
            <div className="p-2" style={{ height: chart.position?.h ? chart.position.h * 100 - 50 : 350 }}>
              <ChartComponent chart={chart} />
            </div>
          </div>
        ))}
      </GridLayout>
    </div>
  );
}
