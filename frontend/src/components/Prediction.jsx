import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, Smartphone, UploadCloud, ChevronRight, AlertTriangle, CheckCircle } from 'lucide-react';

import PatientReport from './PatientReport';

const Prediction = () => {
    const [formData, setFormData] = useState({
        age: 45, gender: 'Male', bmi: 24.5, glucose_level: 100, insulin_level: 80, blood_pressure: 120
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [batchResults, setBatchResults] = useState(null);
    const [mode, setMode] = useState('manual');
    const [selectedPatient, setSelectedPatient] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleBatchPredict = async () => {
        if (!file) return;
        setLoading(true);
        const data = new FormData();
        data.append('file', file);

        try {
            const res = await fetch('http://localhost:8001/api/predict/batch', {
                method: 'POST',
                body: data
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Batch processing failed');
            }

            const results = await res.json();
            if (Array.isArray(results)) {
                setBatchResults(results);
            } else {
                throw new Error("Results format mismatch");
            }
        } catch (e) {
            console.error(e);
            alert(`Error: ${e.message}`);
            setBatchResults(null);
        } finally {
            setLoading(false);
        }
    };

    const getAnalytics = (results) => {
        const highRisk = results.filter(r => r.prediction === 1).length;
        const lowRisk = results.length - highRisk;
        return [
            { name: 'High Risk', value: highRisk, color: '#F43F5E' },
            { name: 'Low Risk', value: lowRisk, color: '#10B981' }
        ];
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePredict = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8001/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            // Store full data object to ensure details are available for report
            setResult(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h2 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem', letterSpacing: '-1px' }}>AI Disease Intelligence</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Advanced neural network analysis for early detection</p>
            </header>

            <div className="glass-panel" style={{ padding: '0.5rem', display: 'inline-flex', background: 'rgba(0,0,0,0.2)', borderRadius: '16px', marginBottom: '2rem', border: '1px solid var(--glass-border)' }}>
                <TabButton active={mode === 'manual'} onClick={() => setMode('manual')} icon={<Smartphone size={18} />} label="Manual Entry" />
                <TabButton active={mode === 'batch'} onClick={() => setMode('batch')} icon={<UploadCloud size={18} />} label="Batch Upload" />
            </div>

            <div className="glass-panel fade-in-up" style={{ padding: '3rem', position: 'relative', overflow: 'hidden' }}>
                {/* Decoration */}
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' }}></div>

                {mode === 'manual' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'start' }}>
                        <div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                <InputGroup label="Age" name="age" type="number" value={formData.age} onChange={handleChange} />
                                <InputGroup label="BMI" name="bmi" type="number" value={formData.bmi} onChange={handleChange} />
                                <InputGroup label="Glucose (mg/dL)" name="glucose_level" type="number" value={formData.glucose_level} onChange={handleChange} />
                                <InputGroup label="Insulin" name="insulin_level" type="number" value={formData.insulin_level} onChange={handleChange} />
                                <InputGroup label="Blood Pressure" name="blood_pressure" type="number" value={formData.blood_pressure} onChange={handleChange} />

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>Gender</label>
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleChange}
                                            style={{
                                                width: '100%',
                                                background: 'rgba(255,255,255,0.03)',
                                                border: '1px solid var(--glass-border)',
                                                color: '#fff',
                                                padding: '14px',
                                                borderRadius: '12px',
                                                appearance: 'none',
                                                outline: 'none',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <option style={{ background: '#1E1B4B' }}>Male</option>
                                            <option style={{ background: '#1E1B4B' }}>Female</option>
                                        </select>
                                        <ChevronRight size={16} style={{ position: 'absolute', right: '14px', top: '16px', transform: 'rotate(90deg)', pointerEvents: 'none', opacity: 0.5 }} />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handlePredict}
                                disabled={loading}
                                className="btn-glow"
                                style={{
                                    width: '100%',
                                    padding: '18px',
                                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                                    border: 'none',
                                    borderRadius: '16px',
                                    color: '#fff',
                                    fontSize: '1.1rem',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    opacity: loading ? 0.7 : 1,
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px'
                                }}
                            >
                                {loading ? (
                                    <>Processing Neural Network...</>
                                ) : (
                                    <>Analyze Risk Profile <ChevronRight size={20} /></>
                                )}
                            </button>

                            <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                Powered by Apache Spark™ Gradient Boosted Trees
                            </div>
                        </div>

                        {/* Result Card Side */}
                        <div>
                            {result ? (
                                <div className="fade-in-up" style={{
                                    background: result.prediction === 1
                                        ? 'linear-gradient(180deg, rgba(244, 63, 94, 0.1), rgba(244, 63, 94, 0.05))'
                                        : 'linear-gradient(180deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))',
                                    borderRadius: '24px',
                                    padding: '2rem',
                                    border: `1px solid ${result.prediction === 1 ? 'var(--danger-glow)' : 'var(--success-glow)'}`,
                                    textAlign: 'center'
                                }}>
                                    <div style={{
                                        width: '80px', height: '80px', margin: '0 auto 1.5rem', borderRadius: '50%',
                                        background: result.prediction === 1 ? 'rgba(244, 63, 94, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        boxShadow: result.prediction === 1 ? '0 0 30px var(--danger-glow)' : '0 0 30px var(--success-glow)'
                                    }}>
                                        {result.prediction === 1 ? <AlertTriangle size={40} color="var(--danger)" /> : <CheckCircle size={40} color="var(--success)" />}
                                    </div>

                                    <h3 style={{ fontSize: '1.8rem', margin: '0 0 0.5rem', color: '#fff' }}>
                                        {result.prediction === 1 ? 'High Risk Detected' : 'Low Risk Profile'}
                                    </h3>

                                    <div style={{ fontSize: '3.5rem', fontWeight: '800', margin: '1rem 0', background: '-webkit-linear-gradient(top, #fff, rgba(255,255,255,0.5))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                        {result.risk_score}%
                                    </div>

                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>AI Confidence Score based on clinical markers.</p>

                                    <button
                                        onClick={() => setSelectedPatient({ ...result, patient_id: 'Manual Entry' })}
                                        style={{
                                            background: 'rgba(255,255,255,0.1)',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            color: '#fff', padding: '12px 24px', borderRadius: '12px',
                                            cursor: 'pointer', fontSize: '1rem', fontWeight: '500',
                                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.15)'}
                                        onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
                                    >
                                        <FileText size={18} /> View Detailed Report
                                    </button>
                                </div>
                            ) : (
                                <div style={{
                                    height: '100%', minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                    border: '2px dashed var(--glass-border)', borderRadius: '24px', opacity: 0.5
                                }}>
                                    <Smartphone size={48} style={{ marginBottom: '1rem' }} />
                                    <p>Enter patient vitals to generate analysis</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="fade-in">
                        <div style={{ border: '2px dashed var(--glass-border)', borderRadius: '24px', padding: '4rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)', transition: 'all 0.3s ease' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                <UploadCloud size={40} color="var(--accent-primary)" />
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Upload Patient CSV</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Drag and drop your file here, or click to browse</p>

                            <input type="file" accept=".csv" onChange={handleFileChange} style={{ display: 'none' }} id="file-upload" />
                            <label htmlFor="file-upload" style={{
                                padding: '12px 30px', background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)',
                                borderRadius: '12px', cursor: 'pointer', color: '#fff', fontWeight: '500',
                                display: 'inline-block', marginBottom: '1rem'
                            }}>
                                {file ? file.name : "Select File"}
                            </label>

                            <br />

                            <button onClick={handleBatchPredict} disabled={!file || loading} style={{
                                padding: '14px 40px',
                                background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent-tertiary))',
                                border: 'none',
                                borderRadius: '12px',
                                color: '#fff',
                                fontWeight: '600',
                                cursor: 'pointer',
                                marginTop: '2rem',
                                boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
                                opacity: !file ? 0.5 : 1
                            }}>
                                {loading ? 'Processing Batch...' : 'Analyze Cohort Data'}
                            </button>
                        </div>

                        {batchResults && (
                            <div style={{ marginTop: '3rem' }}>
                                {/* Batch visualization code here - Simplified for brevity but keeping core logic */}
                                <div style={{ overflowX: 'auto', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                                        <thead style={{ background: 'rgba(255,255,255,0.05)' }}>
                                            <tr style={{ textAlign: 'left' }}>
                                                <th style={{ padding: '1.5rem' }}>Patient ID</th>
                                                <th style={{ padding: '1.5rem' }}>Glucose</th>
                                                <th style={{ padding: '1.5rem' }}>Status</th>
                                                <th style={{ padding: '1.5rem' }}>Risk Score</th>
                                                <th style={{ padding: '1.5rem' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {batchResults.map((row, i) => (
                                                <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                                    <td style={{ padding: '1.5rem', fontFamily: 'monospace' }}>{row.patient_id}</td>
                                                    <td style={{ padding: '1.5rem' }}>{row.glucose_level || '-'}</td>
                                                    <td style={{ padding: '1.5rem' }}>
                                                        <span style={{
                                                            padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold',
                                                            background: row.prediction === 1 ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                                                            color: row.prediction === 1 ? 'var(--danger)' : 'var(--success)',
                                                            border: row.prediction === 1 ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)'
                                                        }}>
                                                            {row.prediction === 1 ? 'High Risk' : 'Low Risk'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1.5rem' }}>
                                                        <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                                            <div style={{ width: `${row.probability * 100}%`, height: '100%', background: row.prediction === 1 ? 'var(--danger)' : 'var(--success)' }}></div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1.5rem' }}>
                                                        <button onClick={() => setSelectedPatient(row)} style={{ color: 'var(--accent-primary)', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: '500' }}>View Report</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <PatientReport
                data={selectedPatient}
                onClose={() => setSelectedPatient(null)}
            />
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }) => (
    <button onClick={onClick} style={{
        padding: '12px 24px',
        background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
        border: 'none',
        borderRadius: '12px',
        color: active ? '#fff' : 'var(--text-secondary)',
        fontWeight: active ? '600' : '500',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: '8px',
        transition: 'all 0.3s ease'
    }}>
        {icon} {label}
    </button>
);

const InputGroup = ({ label, name, type, value, onChange }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>{label}</label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                padding: '14px',
                borderRadius: '12px',
                outline: 'none'
            }}
        />
    </div>
);

export default Prediction;
