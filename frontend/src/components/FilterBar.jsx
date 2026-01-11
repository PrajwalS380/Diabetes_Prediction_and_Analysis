import React from 'react';
import { Filter } from 'lucide-react';

const FilterBar = ({ onFilterChange }) => {
    const [filters, setFilters] = React.useState({
        region: 'All',
        gender: 'All',
        min_age: '',
        max_age: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        const newFilters = { ...filters, [name]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <div className="glass-panel" style={{ padding: '1rem 2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                <Filter size={20} />
                <span style={{ letterSpacing: '0.5px' }}>FILTERS</span>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="select-wrapper">
                    <select name="region" value={filters.region} onChange={handleChange} style={inputStyle}>
                        <option value="All">All Regions</option>
                        <option value="North">North</option>
                        <option value="South">South</option>
                        <option value="East">East</option>
                        <option value="West">West</option>
                        <option value="Central">Central</option>
                    </select>
                </div>

                <div className="select-wrapper">
                    <select name="gender" value={filters.gender} onChange={handleChange} style={inputStyle}>
                        <option value="All">All Genders</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Age:</span>
                    <input name="min_age" type="number" placeholder="0" value={filters.min_age} onChange={handleChange} style={{ ...numberInputStyle, width: '40px' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>-</span>
                    <input name="max_age" type="number" placeholder="100" value={filters.max_age} onChange={handleChange} style={{ ...numberInputStyle, width: '40px' }} />
                </div>
            </div>

            <style>{`
                .select-wrapper {
                    position: relative;
                }
                .select-wrapper::after {
                    content: '▼';
                    position: absolute;
                    right: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-secondary);
                    font-size: 0.7rem;
                    pointer-events: none;
                }
                select option {
                    background-color: #0F172A;
                    color: #fff;
                    padding: 10px;
                }
            `}</style>
        </div>
    );
};

const inputStyle = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--glass-border)',
    color: '#fff',
    padding: '10px 36px 10px 16px',
    borderRadius: '8px',
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none',
    fontSize: '0.9rem',
    minWidth: '140px'
};

const numberInputStyle = {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    outline: 'none',
    fontSize: '0.9rem',
    textAlign: 'center'
};

export default FilterBar;
