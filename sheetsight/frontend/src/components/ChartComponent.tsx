import { useQuery } from '@tanstack/react-query';
import ReactEChartsCore from 'echarts-for-react';
import api from '../services/api';

interface ChartProps {
  chart: {
    id: string;
    datasetId: string;
    chartType: string;
    xField: string;
    yField: string;
    colorField?: string;
    title: string;
    options?: any;
  };
}

export default function ChartComponent({ chart }: ChartProps) {
  const { data: datasetData, isLoading } = useQuery({
    queryKey: ['dataset-data', chart.datasetId],
    queryFn: () => api.get(`/datasets/${chart.datasetId}/data?limit=500`).then((r) => r.data),
    enabled: !!chart.datasetId,
  });

  if (isLoading) return <div className="flex items-center justify-center h-full text-gray-400 text-sm">Loading chart data...</div>;
  if (!datasetData || !datasetData.rows?.length) {
    return <div className="flex items-center justify-center h-full text-gray-400 text-sm">No data available</div>;
  }

  const { rows, columns } = datasetData;
  const xField = chart.xField || columns[0];
  const yField = chart.yField || (columns.length > 1 ? columns[1] : columns[0]);

  const getOption = () => {
    const base = {
      title: { show: false },
      tooltip: { trigger: 'axis' as const },
      grid: { left: 50, right: 20, top: 20, bottom: 40 },
    };

    switch (chart.chartType) {
      case 'BAR':
        return {
          ...base,
          xAxis: { type: 'category' as const, data: rows.map((r: any) => r[xField]), axisLabel: { rotate: 45 } },
          yAxis: { type: 'value' as const },
          series: [{ type: 'bar' as const, data: rows.map((r: any) => Number(r[yField]) || 0) }],
        };
      case 'LINE':
        return {
          ...base,
          xAxis: { type: 'category' as const, data: rows.map((r: any) => r[xField]) },
          yAxis: { type: 'value' as const },
          series: [{ type: 'line' as const, data: rows.map((r: any) => Number(r[yField]) || 0), smooth: true }],
        };
      case 'PIE':
        return {
          ...base,
          tooltip: { trigger: 'item' as const },
          series: [{
            type: 'pie' as const,
            radius: ['0%', '70%'],
            data: rows.slice(0, 20).map((r: any) => ({
              name: r[xField],
              value: Number(r[yField]) || 0,
            })),
          }],
        };
      case 'SCATTER':
        return {
          ...base,
          xAxis: { type: 'value' as const },
          yAxis: { type: 'value' as const },
          series: [{
            type: 'scatter' as const,
            data: rows.map((r: any) => [Number(r[xField]) || 0, Number(r[yField]) || 0]),
          }],
        };
      case 'AREA':
        return {
          ...base,
          xAxis: { type: 'category' as const, data: rows.map((r: any) => r[xField]) },
          yAxis: { type: 'value' as const },
          series: [{ type: 'line' as const, data: rows.map((r: any) => Number(r[yField]) || 0), areaStyle: {}, smooth: true }],
        };
      default:
        return {
          ...base,
          xAxis: { type: 'category' as const, data: rows.map((r: any) => r[xField]) },
          yAxis: { type: 'value' as const },
          series: [{ type: 'bar' as const, data: rows.map((r: any) => Number(r[yField]) || 0) }],
        };
    }
  };

  return (
    <ReactEChartsCore
      option={getOption()}
      style={{ height: '100%', width: '100%' }}
      notMerge
      lazyUpdate
    />
  );
}
