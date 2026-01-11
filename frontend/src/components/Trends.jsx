import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import FilterBar from './FilterBar';

const Trends = () => {
    const [data, setData] = useState([]);
    const [hotspots, setHotspots] = useState([]);
    const [clusters, setClusters] = useState([]);

    const fetchData = (filters = {}) => {
        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([_, v]) => v !== '' && v !== 'All')
        );
        const query = new URLSearchParams(cleanFilters).toString();

        fetch(`http://localhost:8001/api/dashboard/trends?${query}`)
            .then(res => res.json())
            .then(data => {
                const formatted = data.map(d => ({ name: d.month_year, cases: d.count }));
                setData(formatted);
            })
            .catch(r => console.error(r));

        fetch(`http://localhost:8001/api/dashboard/hotspots?${query}`)
            .then(res => res.json())
            .then(data => setHotspots(data))
            .catch(r => console.error(r));

        fetch(`http://localhost:8001/api/ml/patterns?${query}`)
            .then(res => res.json())
            .then(data => setClusters(data))
            .catch(r => console.error(r));
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleFilterChange = (filters) => {
        fetchData(filters);
    };

    return (
        <div className="fade-in">
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Analytics & Trends</h2>
            <FilterBar onFilterChange={handleFilterChange} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
                    <h3>Seasonal Disease Variation</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="#9aa0a6" />
                            <YAxis stroke="#9aa0a6" />
                            <Tooltip contentStyle={{ backgroundColor: '#0f1014', borderColor: '#333' }} />
                            <Line type="monotone" dataKey="cases" stroke="#c58af9" strokeWidth={3} dot={{ r: 4, fill: '#c58af9' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
                    <h3>AI Cluster Analysis (Age vs Glucose)</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <ScatterChart>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis type="number" dataKey="center_age" name="Age" stroke="#9aa0a6" label={{ value: 'Age', position: 'insideBottom', offset: 0, fill: '#666' }} />
                            <YAxis type="number" dataKey="center_glucose" name="Glucose" stroke="#9aa0a6" label={{ value: 'Glucose (mg/dL)', angle: -90, position: 'insideLeft', fill: '#666' }} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f1014', borderColor: '#333' }} />
                            <Scatter name="Clusters" data={clusters} fill="#8ab4f8" fillOpacity={0.8} />
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem' }}>
                <h3>Regional Hotspots</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {hotspots.length === 0 ? <p>Loading hotspots...</p> : hotspots.map(h => (
                        <div key={h.region} style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1.5rem',
                            borderRadius: '16px',
                            flex: 1,
                            minWidth: '150px'
                        }}>
                            <div style={{ opacity: 0.7 }}>{h.region} Region</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                {h.case_count} cases
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Avg Age: {h.avg_age ? h.avg_age.toFixed(1) : '-'} | BMI: {h.avg_bmi ? h.avg_bmi.toFixed(1) : '-'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default Trends;
