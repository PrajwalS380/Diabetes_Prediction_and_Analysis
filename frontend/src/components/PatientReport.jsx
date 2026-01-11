import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { FileText, Printer, XCircle, AlertTriangle, Activity, Utensils, Heart } from 'lucide-react';

const PatientReport = ({ data, onClose }) => {
    const [animateBlur, setAnimateBlur] = useState(false);
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        if (data) {
            // Sequence: Content appears, then background blurs
            const timer1 = setTimeout(() => setShowContent(true), 10);
            const timer2 = setTimeout(() => setAnimateBlur(true), 400); // Blur starts after content is visible
            return () => {
                clearTimeout(timer1);
                clearTimeout(timer2);
            };
        }
    }, [data]);

    if (!data) return null;

    const { details, patient_id, risk_score, status, ai_recommendation } = data;

    // Safety check for missing details
    const safeDetails = details || {
        factors: [],
        complications: {},
        diet: {},
        exercise: {},
        alerts: []
    };

    const handlePrint = () => {
        window.print();
    };

    const modalContent = (
        <div className="report-portal" style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            zIndex: 10000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '2rem',
            transition: 'backdrop-filter 0.8s ease, background-color 0.8s ease',
            backdropFilter: animateBlur ? 'blur(16px)' : 'blur(0px)',
            backgroundColor: animateBlur ? 'rgba(5, 5, 17, 0.7)' : 'rgba(5, 5, 17, 0)',
            pointerEvents: 'all' // Ensure clicks work
        }}>
            <div className={`report-container ${showContent ? 'active' : ''}`} style={{
                background: 'linear-gradient(145deg, rgba(30, 27, 75, 0.95), rgba(15, 23, 42, 0.98))',
                width: '100%', maxWidth: '1000px', maxHeight: '90vh',
                borderRadius: '24px',
                border: '1px solid var(--glass-border)',
                boxShadow: '0 0 80px rgba(0,0,0,0.6)',
                overflowY: 'auto',
                position: 'relative',
                opacity: 0,
                transform: 'translateY(30px) scale(0.95)',
                transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
            }}>
                <style>{`
                    .report-container.active {
                        opacity: 1 !important;
                        transform: translateY(0) scale(1) !important;
                    }
                `}</style>
                {/* Close Button */}
                <button onClick={onClose} className="no-print" style={{
                    position: 'absolute', top: '1.5rem', right: '1.5rem',
                    background: 'rgba(255,255,255,0.05)', border: 'none',
                    color: '#fff', borderRadius: '50%',
                    width: '40px', height: '40px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.2s',
                    zIndex: 10
                }}>
                    <XCircle size={24} />
                </button>

                <div style={{ padding: '3rem' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--glass-border)', paddingBottom: '2rem', marginBottom: '2rem' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
                                <FileText color="var(--accent-primary)" size={28} />
                                <h1 className="text-gradient" style={{ margin: 0, fontSize: '2.5rem' }}>Patient Report</h1>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '3.2rem', fontFamily: 'monospace', letterSpacing: '1px' }}>ID: {patient_id}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{
                                fontSize: '3.5rem', fontWeight: '800', lineHeight: 1,
                                background: status === 'High Risk'
                                    ? 'linear-gradient(135deg, var(--danger), #FCA5A5)'
                                    : 'linear-gradient(135deg, var(--success), #6EE7B7)',
                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                filter: 'drop-shadow(0 0 20px rgba(0,0,0,0.3))'
                            }}>
                                {risk_score}%
                            </div>
                            <div style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Risk Probability</div>
                        </div>
                    </div>

                    {/* Critical Alerts */}
                    {safeDetails.alerts && safeDetails.alerts.map((alert, i) => (
                        <div key={i} className="glass-panel" style={{
                            background: 'rgba(244, 63, 94, 0.1)',
                            border: '1px solid var(--danger-glow)',
                            padding: '1rem 1.5rem', borderRadius: '16px', marginBottom: '2rem',
                            display: 'flex', alignItems: 'center', gap: '1rem',
                            animation: 'pulse 3s infinite'
                        }}>
                            <AlertTriangle color="var(--danger)" size={24} />
                            <strong style={{ color: '#FCA5A5', fontSize: '1.1rem' }}>{alert}</strong>
                        </div>
                    ))}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>

                        {/* Left Column */}
                        <div>
                            <SectionTitle title="Explainable AI Factors" />
                            <div style={{ marginBottom: '2.5rem' }}>
                                {safeDetails.factors.map((f, i) => (
                                    <div key={i} style={{ marginBottom: '1.2rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                            <span>{f.factor} <span style={{ color: 'var(--text-muted)' }}>({f.value})</span></span>
                                            <span style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>{f.contribution} Impact</span>
                                        </div>
                                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{
                                                width: f.contribution, height: '100%', borderRadius: '4px',
                                                background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                                                boxShadow: '0 0 10px var(--accent-glow)'
                                            }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <SectionTitle title="Projected Complications" />
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                                {Object.entries(safeDetails.complications).map(([name, score]) => (
                                    <div key={name} className="glass-panel" style={{ padding: '1.2rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
                                        <div style={{
                                            fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem',
                                            color: score > 50 ? 'var(--danger)' : 'var(--success)',
                                            textShadow: score > 50 ? '0 0 10px var(--danger-glow)' : 'none'
                                        }}>
                                            {score}%
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.2 }}>{name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <SectionTitle title="Personalized Care Plan" />

                            <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                                    <Utensils size={20} color="var(--success)" />
                                    <h4 style={{ margin: 0, color: 'var(--success)' }}>Nutrition Strategy</h4>
                                </div>
                                <ul style={{ paddingLeft: '1.2rem', margin: 0, lineHeight: '1.8', color: '#e2e8f0' }}>
                                    <li><span style={{ color: 'var(--text-muted)' }}>Breakfast:</span> {safeDetails.diet.Breakfast}</li>
                                    <li><span style={{ color: 'var(--text-muted)' }}>Lunch:</span> {safeDetails.diet.Lunch}</li>
                                    <li><span style={{ color: 'var(--text-muted)' }}>Dinner:</span> {safeDetails.diet.Dinner}</li>
                                    <li style={{
                                        marginTop: '0.5rem',
                                        listStyle: 'none',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        color: safeDetails.diet.sugar_severity === 'high' ? 'var(--danger)' :
                                            safeDetails.diet.sugar_severity === 'low' ? 'var(--success)' :
                                                '#FCD34D', // default/medium
                                        fontWeight: safeDetails.diet.sugar_severity === 'high' ? '700' : '500'
                                    }}>
                                        <AlertTriangle size={14} /> Sugar Limit: {safeDetails.diet["Sugar Limit"]}
                                    </li>
                                </ul>
                            </div>

                            <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                                    <Activity size={20} color="var(--accent-primary)" />
                                    <h4 style={{ margin: 0, color: 'var(--accent-primary)' }}>Activity Protocol</h4>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.8rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Daily Goal</span>
                                    <strong style={{ color: '#fff' }}>{safeDetails.exercise.Goal}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.8rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Focus</span>
                                    <strong style={{ color: '#fff', textAlign: 'right' }}>{safeDetails.exercise.Type}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Duration</span>
                                    <strong style={{ color: '#fff' }}>{safeDetails.exercise.Schedule}</strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
                        <SectionTitle title="Clinical Analysis Summary" />
                        <p style={{ lineHeight: '1.8', fontSize: '1.1rem', color: '#CBD5E1', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', borderLeft: '4px solid var(--accent-secondary)' }}>
                            {ai_recommendation}
                        </p>
                    </div>

                    <div className="no-print" style={{ marginTop: '3rem', textAlign: 'center' }}>
                        <button onClick={handlePrint} className="btn-glow" style={{
                            padding: '14px 32px', background: 'var(--text-primary)', color: '#0F172A',
                            fontWeight: '700', border: 'none', borderRadius: '12px', cursor: 'pointer',
                            fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.8rem',
                            boxShadow: '0 0 20px rgba(255,255,255,0.3)'
                        }}>
                            <Printer size={20} /> Export Medical Report
                        </button>
                    </div>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    @page { margin: 0; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff !important; }
                    body * { visibility: hidden; }
                    .report-portal, .report-portal * { visibility: visible; }
                    .report-portal { 
                        position: absolute; left: 0; top: 0; width: 100%; height: auto; 
                        background: #fff !important; padding: 0; display: block;
                        backdrop-filter: none !important;
                    }
                    .report-container { 
                        position: relative; left: 0; top: 0; width: 100%; margin: 0; padding: 20px; 
                        box-shadow: none; border: none; background: #fff !important; color: #000 !important; 
                        overflow: visible !important; transform: none !important; opacity: 1 !important;
                        max-width: 100% !important; max-height: none !important;
                    }
                    .no-print { display: none !important; }
                    h1, h2, h3, h4, strong, span, p, div { color: #000 !important; text-shadow: none !important; box-shadow: none !important; }
                    .glass-panel { border: 1px solid #ccc !important; background: #f8f9fa !important; color: #000 !important; }
                    .text-gradient { background: none !important; -webkit-text-fill-color: #000 !important; color: #000 !important; }
                }
            `}</style>
        </div>
    );

    // Use a Portal to render the modal at the end of the document body
    return ReactDOM.createPortal(modalContent, document.body);
};

const SectionTitle = ({ title }) => (
    <h3 style={{
        borderLeft: '4px solid var(--accent-secondary)',
        paddingLeft: '1rem',
        marginBottom: '1.5rem',
        textTransform: 'uppercase',
        fontSize: '0.85rem',
        letterSpacing: '2px',
        color: 'var(--text-secondary)',
        fontWeight: '600'
    }}>{title}</h3>
);

export default PatientReport;
