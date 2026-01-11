import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Users, AlertCircle, Droplet } from 'lucide-react';
import FilterBar from './FilterBar';

const Dashboard = () => {
    const [stats, setStats] = React.useState(null);
    const [chartData, setChartData] = React.useState([]);
    const [activeFilters, setActiveFilters] = React.useState({});
    const [loading, setLoading] = React.useState(true);

    const fetchData = (filters = {}) => {
        setLoading(true);
        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([_, v]) => v !== '' && v !== 'All')
        );
        const query = new URLSearchParams(cleanFilters).toString();

        Promise.all([
            fetch(`http://localhost:8001/api/dashboard/stats?${query}`).then(res => res.json()),
            fetch(`http://localhost:8001/api/dashboard/trends?${query}`).then(res => res.json())
        ]).then(([statsData, trendsData]) => {
            setStats(statsData);
            const formatted = trendsData.map(d => ({
                name: d.month_year,
                cases: d.count,
                risk: d.risk
            }));
            setChartData(formatted);
        }).catch(err => {
            console.error("Dashboard fetch error:", err);
            setStats(null);
            setChartData([]);
        }).finally(() => {
            setLoading(false);
        });
    };

    React.useEffect(() => {
        fetchData();
    }, []);

    const handleFilterChange = (filters) => {
        setActiveFilters(filters);
        fetchData(filters);
    };

    return (
        <div className="dashboard fade-in">
            <header style={{ marginBottom: '2.5rem' }}>
                <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Overview Dashboard</h2>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Real-time analytics across patient cohorts</p>
            </header>

            <FilterBar onFilterChange={handleFilterChange} />

            {loading ? (
                <div style={{ textAlign: 'center', padding: '6rem', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--accent-primary)', animation: 'pulse 2s infinite' }}>Initializing Analytics Engine...</div>
                </div>
            ) : (
                <div className="fade-in-up delay-1">
                    <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                        <StatCard
                            label="Total Patients"
                            value={stats?.total_patients?.toLocaleString() || "0"}
                            icon={<Users size={24} color="#60A5FA" />}
                            trend="+12% vs last month"
                            delay="0s"
                        />
                        <StatCard
                            label="Diabetes Cases"
                            value={stats?.diabetes_cases?.toLocaleString() || "0"}
                            icon={<Activity size={24} color="#F43F5E" />}
                            isDanger={true}
                            trend="High Risk Detected"
                            delay="0.1s"
                        />
                        <StatCard
                            label="Prevalence Rate"
                            value={stats?.prevalence_rate ? `${stats.prevalence_rate}%` : "0%"}
                            icon={<AlertCircle size={24} color="#8B5CF6" />}
                            trend="Stable"
                            delay="0.2s"
                        />
                        <StatCard
                            label="Avg Glucose"
                            value={stats?.avg_glucose ? `${stats.avg_glucose}` : "0"}
                            subValue="mg/dL"
                            icon={<Droplet size={24} color="#34D399" />}
                            trend="Within normal range"
                            delay="0.3s"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                        <div className="glass-panel" style={{ padding: '2rem', height: '420px', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Disease Spread Trend</h3>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Longitudinal analysis over time</span>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <select style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid var(--glass-border)',
                                        color: 'var(--text-secondary)',
                                        borderRadius: '8px',
                                        padding: '6px 12px',
                                        paddingRight: '30px',
                                        outline: 'none',
                                        cursor: 'pointer',
                                        appearance: 'none',
                                        fontSize: '0.85rem'
                                    }}>
                                        <option style={{ background: '#0F172A', color: '#fff' }}>Last 12 Months</option>
                                    </select>
                                    <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.7rem', color: 'var(--text-secondary)', pointerEvents: 'none' }}>▼</span>
                                </div>
                            </div>
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="80%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                                borderRadius: '12px',
                                                border: '1px solid var(--glass-border)',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                                                padding: '12px'
                                            }}
                                            itemStyle={{ color: '#fff', fontSize: '0.9rem' }}
                                            cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="cases"
                                            stroke="var(--accent-primary)"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorCases)"
                                            activeDot={{ r: 6, fill: '#fff', stroke: 'var(--accent-primary)', strokeWidth: 2 }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <EmptyState />
                            )}
                        </div>

                        <div className="glass-panel" style={{ padding: '2rem', height: '420px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Risk Distribution</h3>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>High-risk patient segmentation</span>
                            </div>

                            {chartData.length > 0 ? (
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} />
                                            <Tooltip
                                                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}
                                            />
                                            <Bar dataKey="risk" fill="var(--accent-secondary)" radius={[6, 6, 0, 0]} name="High Risk Cases">
                                                {chartData.map((entry, index) => (
                                                    <cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--accent-secondary)' : 'var(--accent-tertiary)'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <EmptyState />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StatCard = ({ label, value, subValue, icon, trend, isDanger, delay }) => (
    <div className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden', animationDelay: delay }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '12px' }}>
                {icon}
            </div>
            {isDanger && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)', boxShadow: '0 0 8px var(--danger)' }}></div>}
        </div>

        <div style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '4px', letterSpacing: '-1px' }}>
            {value} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '400' }}>{subValue}</span>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{label}</div>

        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.75rem', color: isDanger ? 'var(--danger)' : 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isDanger ? '⚠' : '↗'} {trend}
        </div>
    </div>
);

const EmptyState = () => (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '1rem' }}>
        <Activity size={48} opacity={0.2} />
        <div>No analytics data available</div>
    </div>
);

export default Dashboard;
