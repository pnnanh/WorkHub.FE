import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { systemApi, HealthStatus } from '@/core/api/system.api';
import { Button } from '@/shared/components/ui/Button';

export const SystemHealthPage = () => {
    const { t } = useTranslation('admin');
    const [health, setHealth] = useState<HealthStatus | null>(null);
    const [liveness, setLiveness] = useState<string>('');
    const [readiness, setReadiness] = useState<string>('');
    const [metrics, setMetrics] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [healthRes, liveRes, readyRes, metricsRes] = await Promise.all([
                systemApi.getHealth(),
                systemApi.getLiveness(),
                systemApi.getReadiness(),
                systemApi.getMetrics(),
            ]);

            if (healthRes.isSuccess) setHealth(healthRes.value);
            if (liveRes.isSuccess) setLiveness(liveRes.value || '');
            if (readyRes.isSuccess) setReadiness(readyRes.value || '');
            if (metricsRes.isSuccess) setMetrics(metricsRes.value);

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Failed to fetch system data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // Auto-refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'healthy':
            case 'alive':
            case 'ready':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'degraded':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'unhealthy':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return 'text-slate-600 bg-slate-50 border-slate-200';
        }
    };

    const mapStatusLabel = (status?: string) => {
        const value = status?.toLowerCase();
        if (!value) return t('systemHealth.unknown');
        const keyMap: Record<string, string> = {
            healthy: 'systemHealth.statuses.healthy',
            alive: 'systemHealth.statuses.alive',
            ready: 'systemHealth.statuses.ready',
            degraded: 'systemHealth.statuses.degraded',
            unhealthy: 'systemHealth.statuses.unhealthy',
        };
        return keyMap[value] ? t(keyMap[value]) : status;
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{t('systemHealth.title')}</h1>
                        <p className="text-slate-500 mt-1">{t('systemHealth.subtitle')}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        {lastUpdated && (
                            <span className="text-sm text-slate-500">
                                {t('systemHealth.lastUpdated', { time: lastUpdated.toLocaleTimeString() })}
                            </span>
                        )}
                        <Button onClick={fetchData} isLoading={isLoading} variant="outline">
                            {t('systemHealth.refreshNow')}
                        </Button>
                    </div>
                </div>

                {/* Health Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Aggregated Health */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">{t('systemHealth.overallHealth')}</h3>
                        <div className={`inline-flex items-center px-4 py-2 rounded-lg border ${getStatusColor(health?.status || t('systemHealth.unknown'))}`}>
                            <div className={`w-2.5 h-2.5 rounded-full mr-2 ${health?.status?.toLowerCase() === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`} />
                            <span className="font-bold text-lg">{mapStatusLabel(health?.status)}</span>
                        </div>
                        {health?.details && (
                            <div className="mt-4 space-y-2">
                                {Object.entries(health.details).map(([key, value]: [string, any]) => (
                                    <div key={key} className="flex justify-between text-sm">
                                        <span className="text-slate-600">{t('systemHealth.details.label', { key })}</span>
                                        <span className={`font-medium ${value.status === 'Healthy' ? 'text-green-600' : 'text-red-600'}`}>
                                            {mapStatusLabel(value.status)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Liveness Probe */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">{t('systemHealth.livenessProbe')}</h3>
                        <div className={`inline-flex items-center px-4 py-2 rounded-lg border ${getStatusColor(liveness)}`}>
                            <div className={`w-2.5 h-2.5 rounded-full mr-2 ${liveness?.toLowerCase() === 'alive' ? 'bg-green-500' : 'bg-gray-400'}`} />
                            <span className="font-bold text-lg">{mapStatusLabel(liveness)}</span>
                        </div>
                        <p className="mt-4 text-sm text-slate-500">
                            {t('systemHealth.livenessDescription')}
                        </p>
                    </div>

                    {/* Readiness Probe */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">{t('systemHealth.readinessProbe')}</h3>
                        <div className={`inline-flex items-center px-4 py-2 rounded-lg border ${getStatusColor(readiness)}`}>
                            <div className={`w-2.5 h-2.5 rounded-full mr-2 ${readiness?.toLowerCase() === 'ready' ? 'bg-green-500' : 'bg-gray-400'}`} />
                            <span className="font-bold text-lg">{mapStatusLabel(readiness)}</span>
                        </div>
                        <p className="mt-4 text-sm text-slate-500">
                            {t('systemHealth.readinessDescription')}
                        </p>
                    </div>
                </div>

                {/* Metrics Section */}
                {metrics && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">{t('systemHealth.systemMetrics')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Basic metrics display - verifying structure first would be better but simple iteration is fine */}
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-sm text-slate-500">{t('systemHealth.memoryUsage')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    {metrics?.process?.workingSet ? `${(metrics.process.workingSet / 1024 / 1024).toFixed(2)} MB` : t('systemHealth.na')}
                                </p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-sm text-slate-500">{t('systemHealth.cpuUsage')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    {metrics?.process?.cpuUsage ? `${metrics.process.cpuUsage.toFixed(1)}%` : t('systemHealth.na')}
                                </p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-sm text-slate-500">{t('systemHealth.activeRequests')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    {metrics?.requests?.active ?? t('systemHealth.na')}
                                </p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl">
                                <p className="text-sm text-slate-500">{t('systemHealth.uptime')}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-1">
                                    {metrics?.process?.uptime ? `${(metrics.process.uptime / 3600).toFixed(1)}h` : t('systemHealth.na')}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h4 className="text-sm font-semibold text-slate-900 mb-4">{t('systemHealth.rawMetrics')}</h4>
                            <pre className="bg-slate-900 text-slate-50 p-4 rounded-xl overflow-auto max-h-96 text-xs font-mono">
                                {JSON.stringify(metrics, null, 2)}
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SystemHealthPage;
