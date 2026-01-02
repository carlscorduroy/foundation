import React, { useState, useMemo } from 'react';

// Sample data mimicking Airtable structure
const SAMPLE_FEATURES = [
  { id: 'f1', name: 'Core Data Ingestion Pipeline', detail: 'Real-time satellite telemetry processing with automatic format detection and validation', foundations: ['F0', 'F1'], foundationRequired: 'F1', phase: 'P0', status: 'Complete', capability: 'Data Processing', owner: 'Julian' },
  { id: 'f2', name: 'Coordinate System Alignment', detail: 'Automatic transformation between WGS84, ECEF, and mission-specific reference frames', foundations: ['F0'], foundationRequired: 'F0', phase: 'P0', status: 'Complete', capability: 'Data Processing', owner: 'Matt' },
  { id: 'f3', name: 'Provenance Chain Tracking', detail: 'Cryptographic verification of data lineage from sensor to insight', foundations: ['F1', 'F2'], foundationRequired: 'F2', phase: 'P1', status: 'In Progress', capability: 'Security', owner: 'Julian' },
  { id: 'f4', name: 'Multi-Sensor Fusion Engine', detail: 'Combines optical, SAR, and RF data into unified observation products', foundations: ['F1'], foundationRequired: 'F1', phase: 'P1', status: 'In Progress', capability: 'Data Processing', owner: 'Matt' },
  { id: 'f5', name: 'Trust Score Algorithm', detail: 'ML-based confidence scoring for derived data products', foundations: ['F1', 'F2'], foundationRequired: 'F2', phase: 'P2', status: 'Planned', capability: 'AI/ML', owner: 'Matt' },
  { id: 'f6', name: 'API Gateway v2', detail: 'Rate-limited, authenticated access to Fabric services', foundations: ['F0', 'F1'], foundationRequired: 'F1', phase: 'P1', status: 'In Progress', capability: 'Infrastructure', owner: 'Julian' },
  { id: 'f7', name: 'Visualization Layer', detail: '3D terrain rendering with real-time satellite overlay', foundations: ['F1'], foundationRequired: 'F1', phase: 'P2', status: 'Planned', capability: 'Frontend', owner: 'Matt' },
  { id: 'f8', name: 'Anomaly Detection System', detail: 'Automated identification of unusual patterns in observation data', foundations: ['F2'], foundationRequired: 'F2', phase: 'P3', status: 'Planned', capability: 'AI/ML', owner: 'Julian' },
  { id: 'f9', name: 'User Authentication SSO', detail: 'Enterprise single sign-on with SAML and OIDC support', foundations: ['F0'], foundationRequired: 'F0', phase: 'P0', status: 'Complete', capability: 'Security', owner: 'Julian' },
  { id: 'f10', name: 'Audit Logging System', detail: 'Immutable event log for compliance and forensics', foundations: ['F0', 'F1'], foundationRequired: 'F1', phase: 'P1', status: 'In Progress', capability: 'Security', owner: 'Julian' },
  { id: 'f11', name: 'Data Marketplace Integration', detail: 'Connect to commercial satellite data providers via standardized APIs', foundations: ['F1', 'F2'], foundationRequired: 'F2', phase: 'P4', status: 'Backlog', capability: 'Integration', owner: 'Matt' },
  { id: 'f12', name: 'Predictive Orbit Modeling', detail: 'High-fidelity propagation for observation planning', foundations: ['F1'], foundationRequired: 'F1', phase: 'P2', status: 'Planned', capability: 'Data Processing', owner: 'Julian' },
  { id: 'f13', name: 'Customer Dashboard', detail: 'Self-service portal for data access and subscription management', foundations: ['F1', 'F2'], foundationRequired: 'F2', phase: 'P3', status: 'Planned', capability: 'Frontend', owner: 'Matt' },
  { id: 'f14', name: 'Batch Processing Engine', detail: 'Large-scale historical data reprocessing with checkpointing', foundations: ['F1'], foundationRequired: 'F1', phase: 'P2', status: 'In Progress', capability: 'Infrastructure', owner: 'Matt' },
  { id: 'f15', name: 'Real-time Alerting', detail: 'Push notifications for detected events and threshold breaches', foundations: ['F2'], foundationRequired: 'F2', phase: 'P4', status: 'Backlog', capability: 'Infrastructure', owner: 'Julian' },
  { id: 'f16', name: 'Data Quality Metrics', detail: 'Automated assessment of observation completeness and accuracy', foundations: ['F0', 'F1'], foundationRequired: 'F1', phase: 'P1', status: 'Complete', capability: 'Data Processing', owner: 'Matt' },
  { id: 'f17', name: 'Multi-tenant Isolation', detail: 'Secure data partitioning for enterprise customers', foundations: ['F1', 'F2'], foundationRequired: 'F2', phase: 'P3', status: 'Planned', capability: 'Security', owner: 'Julian' },
  { id: 'f18', name: 'Geospatial Query Engine', detail: 'Fast spatial indexing and polygon intersection queries', foundations: ['F0', 'F1'], foundationRequired: 'F1', phase: 'P1', status: 'In Progress', capability: 'Data Processing', owner: 'Matt' },
  { id: 'f19', name: 'Export & Reporting', detail: 'Generate PDF/CSV reports and GeoTIFF exports', foundations: ['F1'], foundationRequired: 'F1', phase: 'P3', status: 'Backlog', capability: 'Frontend', owner: 'Matt' },
  { id: 'f20', name: 'AI Insight Generator', detail: 'Natural language summaries of observation data', foundations: ['F2'], foundationRequired: 'F2', phase: 'P5', status: 'Backlog', capability: 'AI/ML', owner: 'Julian' },
];

const PHASES = ['P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10'];
const FOUNDATIONS = ['F0', 'F1', 'F2'];
const STATUSES = ['Complete', 'In Progress', 'Planned', 'Backlog'];
const CAPABILITIES = ['Data Processing', 'Security', 'AI/ML', 'Infrastructure', 'Frontend', 'Integration'];
const OWNERS = ['Julian', 'Matt'];

// CRT/Atari/Nintendo retro color palette
const PHASE_COLORS = {
  P0: '#00ff41',  // Matrix green
  P1: '#ff6ec7',  // Hot pink
  P2: '#00d4ff',  // Electric cyan
  P3: '#ff9f1c',  // Nintendo orange
  P4: '#a855f7',  // Purple
  P5: '#facc15',  // Atari yellow
  P6: '#f43f5e',  // Red
  P7: '#22d3d3',  // Teal
  P8: '#84cc16',  // Lime
  P9: '#ec4899',  // Magenta
  P10: '#06b6d4', // Cyan
};

// Foundation colors - distinct neon shades
const FOUNDATION_COLORS = {
  F0: '#00ff41',  // Neon green (terminal)
  F1: '#ff6ec7',  // Hot pink (synthwave)
  F2: '#00d4ff',  // Electric blue (CRT)
};

const STATUS_STYLES = {
  'Complete': { color: '#00ff41', glow: '0 0 10px rgba(0, 255, 65, 0.5)' },
  'In Progress': { color: '#facc15', glow: '0 0 10px rgba(250, 204, 21, 0.5)' },
  'Planned': { color: '#00d4ff', glow: '0 0 10px rgba(0, 212, 255, 0.5)' },
  'Backlog': { color: '#6b7280', glow: 'none' },
};

export default function VisionFlow() {
  const [filters, setFilters] = useState({
    foundations: [],
    foundationRequired: [],
    phases: [],
    statuses: [],
    capabilities: [],
    owners: [],
    search: '',
  });
  
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [hoveredNode, setHoveredNode] = useState(null);

  const filteredFeatures = useMemo(() => {
    return SAMPLE_FEATURES.filter(f => {
      if (filters.foundations.length && !filters.foundations.some(fd => f.foundations.includes(fd))) return false;
      if (filters.foundationRequired.length && !filters.foundationRequired.includes(f.foundationRequired)) return false;
      if (filters.phases.length && !filters.phases.includes(f.phase)) return false;
      if (filters.statuses.length && !filters.statuses.includes(f.status)) return false;
      if (filters.capabilities.length && !filters.capabilities.includes(f.capability)) return false;
      if (filters.owners.length && !filters.owners.includes(f.owner)) return false;
      if (filters.search && !f.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
      return true;
    });
  }, [filters]);

  const activePhases = useMemo(() => {
    const phases = new Set(filteredFeatures.map(f => f.phase));
    return PHASES.filter(p => phases.has(p));
  }, [filteredFeatures]);

  const activeFoundations = useMemo(() => {
    const fds = new Set();
    filteredFeatures.forEach(f => f.foundations.forEach(fd => fds.add(fd)));
    return FOUNDATIONS.filter(f => fds.has(f));
  }, [filteredFeatures]);

  const featuresByPhase = useMemo(() => {
    const grouped = {};
    PHASES.forEach(p => grouped[p] = []);
    filteredFeatures.forEach(f => grouped[f.phase].push(f));
    return grouped;
  }, [filteredFeatures]);

  const toggleFilter = (category, value) => {
    setFilters(prev => {
      const current = prev[category];
      const updated = current.includes(value) 
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const clearFilters = () => {
    setFilters({
      foundations: [],
      foundationRequired: [],
      phases: [],
      statuses: [],
      capabilities: [],
      owners: [],
      search: '',
    });
  };

  const refresh = () => setLastRefresh(new Date());

  const hasActiveFilters = Object.values(filters).some(v => 
    Array.isArray(v) ? v.length > 0 : v !== ''
  );

  // Layout constants - generous spacing (+20px)
  const PHASE_COL_X = 60;
  const FEATURE_COL_X = 280;
  const FOUNDATION_COL_X = 920;
  const ROW_START_Y = 120;
  const PHASE_MIN_HEIGHT = 90;
  const PHASE_GAP = 60;
  const FEATURE_WIDTH = 200;
  const FEATURE_HEIGHT = 76;
  const FEATURE_GAP_X = 48;
  const FEATURE_GAP_Y = 44;
  const FEATURES_PER_ROW = 3;
  const FOUNDATION_HEIGHT = 120;
  const FOUNDATION_GAP = 70;

  const calculatePhaseRowHeight = (phase) => {
    const count = featuresByPhase[phase]?.length || 0;
    const rows = Math.ceil(count / FEATURES_PER_ROW);
    return Math.max(PHASE_MIN_HEIGHT, rows * (FEATURE_HEIGHT + FEATURE_GAP_Y) - FEATURE_GAP_Y + 20);
  };

  const getPhaseY = (phaseIndex) => {
    let y = ROW_START_Y;
    for (let i = 0; i < phaseIndex; i++) {
      y += calculatePhaseRowHeight(activePhases[i]) + PHASE_GAP;
    }
    return y;
  };

  const totalHeight = useMemo(() => {
    let h = ROW_START_Y;
    activePhases.forEach(phase => {
      h += calculatePhaseRowHeight(phase) + PHASE_GAP;
    });
    return Math.max(h + 100, 700);
  }, [activePhases, featuresByPhase]);

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <h1 style={styles.title}>VisionFlow</h1>
            <p style={styles.subtitle}>Portfolio & Dependency Context Map</p>
          </div>
          <div style={styles.headerRight}>
            <span style={styles.refreshInfo}>
              Last sync: {lastRefresh.toLocaleTimeString()}
            </span>
            <button onClick={refresh} style={styles.refreshBtn}>
              ↻ Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div style={styles.filtersContainer}>
        <div style={styles.filtersContent}>
          <div style={styles.filterRow}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Search</label>
              <input
                type="text"
                placeholder="Feature name..."
                value={filters.search}
                onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
                style={styles.searchInput}
              />
            </div>
            
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Foundations</label>
              <div style={styles.chipGroup}>
                {FOUNDATIONS.map(f => (
                  <button
                    key={f}
                    onClick={() => toggleFilter('foundations', f)}
                    style={{
                      ...styles.chip,
                      backgroundColor: filters.foundations.includes(f) ? FOUNDATION_COLORS[f] : 'transparent',
                      color: filters.foundations.includes(f) ? '#000' : FOUNDATION_COLORS[f],
                      borderColor: FOUNDATION_COLORS[f],
                      boxShadow: filters.foundations.includes(f) ? `0 0 12px ${FOUNDATION_COLORS[f]}60` : 'none',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Status</label>
              <div style={styles.chipGroup}>
                {STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => toggleFilter('statuses', s)}
                    style={{
                      ...styles.chip,
                      backgroundColor: filters.statuses.includes(s) ? STATUS_STYLES[s].color : 'transparent',
                      color: filters.statuses.includes(s) ? '#000' : STATUS_STYLES[s].color,
                      borderColor: STATUS_STYLES[s].color,
                      boxShadow: filters.statuses.includes(s) ? STATUS_STYLES[s].glow : 'none',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Phase</label>
              <div style={styles.chipGroup}>
                {['P0', 'P1', 'P2', 'P3', 'P4', 'P5'].map(p => (
                  <button
                    key={p}
                    onClick={() => toggleFilter('phases', p)}
                    style={{
                      ...styles.chip,
                      backgroundColor: filters.phases.includes(p) ? PHASE_COLORS[p] : 'transparent',
                      color: filters.phases.includes(p) ? '#000' : PHASE_COLORS[p],
                      borderColor: PHASE_COLORS[p],
                      boxShadow: filters.phases.includes(p) ? `0 0 12px ${PHASE_COLORS[p]}60` : 'none',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Capability</label>
              <select
                multiple
                value={filters.capabilities}
                onChange={e => setFilters(prev => ({
                  ...prev,
                  capabilities: Array.from(e.target.selectedOptions, o => o.value)
                }))}
                style={styles.select}
              >
                {CAPABILITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Owner</label>
              <select
                multiple
                value={filters.owners}
                onChange={e => setFilters(prev => ({
                  ...prev,
                  owners: Array.from(e.target.selectedOptions, o => o.value)
                }))}
                style={styles.select}
              >
                {OWNERS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            {hasActiveFilters && (
              <button onClick={clearFilters} style={styles.clearBtn}>
                Clear all
              </button>
            )}
          </div>

          <div style={styles.filterStats}>
            Showing {filteredFeatures.length} of {SAMPLE_FEATURES.length} features
            {hasActiveFilters && ' (filtered)'}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Flow Diagram */}
        <div style={styles.flowContainer}>
          <svg style={{ ...styles.flowSvg, height: totalHeight }} viewBox={`0 0 1150 ${totalHeight}`} preserveAspectRatio="xMidYMid meet">
            {/* CRT scanline effect */}
            <defs>
              <pattern id="scanlines" patternUnits="userSpaceOnUse" width="4" height="4">
                <line x1="0" y1="0" x2="4" y2="0" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
              </pattern>
              {/* Glow filters for each foundation */}
              <filter id="glow-f0" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="glow-f1" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="glow-f2" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            
            <rect width="100%" height="100%" fill="#0a0a0a" />
            <rect width="100%" height="100%" fill="url(#scanlines)" />

            {/* Column Labels */}
            <text x={PHASE_COL_X + 70} y="60" style={styles.columnLabel}>PHASES</text>
            <text x={FEATURE_COL_X + 280} y="60" style={styles.columnLabel}>FEATURES</text>
            <text x={FOUNDATION_COL_X + 90} y="60" style={styles.columnLabel}>FOUNDATIONS</text>

            {/* Connection lines - Phase to Feature (colored by phase) */}
            {filteredFeatures.map((feature) => {
              const phaseIndex = activePhases.indexOf(feature.phase);
              if (phaseIndex === -1) return null;
              
              const featuresInPhase = featuresByPhase[feature.phase];
              const indexInPhase = featuresInPhase.indexOf(feature);
              const row = Math.floor(indexInPhase / FEATURES_PER_ROW);
              const col = indexInPhase % FEATURES_PER_ROW;
              
              const phaseY = getPhaseY(phaseIndex);
              const phaseHeight = calculatePhaseRowHeight(feature.phase);
              const featureX = FEATURE_COL_X + col * (FEATURE_WIDTH + FEATURE_GAP_X);
              const featureY = phaseY + 10 + row * (FEATURE_HEIGHT + FEATURE_GAP_Y);
              const isSelected = selectedFeature?.id === feature.id;
              const isHovered = hoveredNode === `feature-${feature.id}`;
              const phaseColor = PHASE_COLORS[feature.phase];
              
              return (
                <g key={`lines-${feature.id}`}>
                  {/* Phase to Feature line - colored by phase */}
                  <path
                    d={`M ${PHASE_COL_X + 140} ${phaseY + phaseHeight / 2} 
                        C ${FEATURE_COL_X - 20} ${phaseY + phaseHeight / 2},
                          ${featureX - 20} ${featureY + FEATURE_HEIGHT / 2},
                          ${featureX} ${featureY + FEATURE_HEIGHT / 2}`}
                    stroke={phaseColor}
                    strokeWidth={isHovered || isSelected ? 2.5 : 1.5}
                    strokeOpacity={isHovered || isSelected ? 1 : 0.4}
                    fill="none"
                    style={{ transition: 'all 0.2s' }}
                  />
                  
                  {/* Feature to Foundation lines - colored by foundation */}
                  {feature.foundations.map(fd => {
                    const fdIndex = activeFoundations.indexOf(fd);
                    if (fdIndex === -1) return null;
                    const foundationY = ROW_START_Y + 100 + fdIndex * (FOUNDATION_HEIGHT + FOUNDATION_GAP);
                    const fdColor = FOUNDATION_COLORS[fd];
                    
                    return (
                      <path
                        key={`${feature.id}-${fd}`}
                        d={`M ${featureX + FEATURE_WIDTH} ${featureY + FEATURE_HEIGHT / 2}
                            C ${FOUNDATION_COL_X - 30} ${featureY + FEATURE_HEIGHT / 2},
                              ${FOUNDATION_COL_X - 30} ${foundationY + FOUNDATION_HEIGHT / 2},
                              ${FOUNDATION_COL_X} ${foundationY + FOUNDATION_HEIGHT / 2}`}
                        stroke={fdColor}
                        strokeWidth={isHovered || isSelected ? 2.5 : 1.5}
                        strokeOpacity={isHovered || isSelected ? 1 : 0.4}
                        fill="none"
                        style={{ transition: 'all 0.2s' }}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Phase Nodes */}
            {activePhases.map((phase, i) => {
              const y = getPhaseY(i);
              const count = featuresByPhase[phase].length;
              const isHovered = hoveredNode === `phase-${phase}`;
              const rowHeight = calculatePhaseRowHeight(phase);
              const phaseColor = PHASE_COLORS[phase];
              
              return (
                <g key={phase}>
                  <rect
                    x={PHASE_COL_X}
                    y={y}
                    width="140"
                    height={rowHeight}
                    rx="6"
                    fill={isHovered ? `${phaseColor}20` : '#0a0a0a'}
                    stroke={phaseColor}
                    strokeWidth={isHovered ? 2 : 1}
                    style={{ 
                      cursor: 'pointer', 
                      transition: 'all 0.15s',
                      filter: isHovered ? `drop-shadow(0 0 8px ${phaseColor}80)` : 'none'
                    }}
                    onMouseEnter={() => setHoveredNode(`phase-${phase}`)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => toggleFilter('phases', phase)}
                  />
                  <text 
                    x={PHASE_COL_X + 70} 
                    y={y + rowHeight / 2 - 8} 
                    textAnchor="middle" 
                    fill={phaseColor} 
                    fontSize="26" 
                    fontWeight="700"
                    fontFamily="'IBM Plex Mono', monospace"
                    style={{ pointerEvents: 'none' }}
                  >
                    {phase}
                  </text>
                  <text 
                    x={PHASE_COL_X + 70} 
                    y={y + rowHeight / 2 + 16} 
                    textAnchor="middle" 
                    fill="#666" 
                    fontSize="12"
                    fontFamily="'IBM Plex Sans', sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {count} feature{count !== 1 ? 's' : ''}
                  </text>
                </g>
              );
            })}

            {/* Foundation Nodes */}
            {activeFoundations.map((fd, i) => {
              const y = ROW_START_Y + 100 + i * (FOUNDATION_HEIGHT + FOUNDATION_GAP);
              const fdColor = FOUNDATION_COLORS[fd];
              const isHovered = hoveredNode === `foundation-${fd}`;
              const connectedCount = filteredFeatures.filter(f => f.foundations.includes(fd)).length;
              
              const descMap = {
                F0: 'Core Infrastructure',
                F1: 'Data Platform', 
                F2: 'Intelligence Layer'
              };
              
              return (
                <g key={fd}>
                  <rect
                    x={FOUNDATION_COL_X}
                    y={y}
                    width="180"
                    height={FOUNDATION_HEIGHT}
                    rx="6"
                    fill={isHovered ? `${fdColor}20` : '#0a0a0a'}
                    stroke={fdColor}
                    strokeWidth={isHovered ? 2 : 1}
                    style={{ 
                      cursor: 'pointer', 
                      transition: 'all 0.15s',
                      filter: isHovered ? `drop-shadow(0 0 12px ${fdColor}80)` : 'none'
                    }}
                    onMouseEnter={() => setHoveredNode(`foundation-${fd}`)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => toggleFilter('foundations', fd)}
                  />
                  <text 
                    x={FOUNDATION_COL_X + 90} 
                    y={y + 45} 
                    textAnchor="middle" 
                    fill={fdColor} 
                    fontSize="32" 
                    fontWeight="700"
                    fontFamily="'IBM Plex Mono', monospace"
                    style={{ pointerEvents: 'none' }}
                  >
                    {fd}
                  </text>
                  <text 
                    x={FOUNDATION_COL_X + 90} 
                    y={y + 72} 
                    textAnchor="middle" 
                    fill="#888" 
                    fontSize="12"
                    fontFamily="'IBM Plex Sans', sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {descMap[fd]}
                  </text>
                  <text 
                    x={FOUNDATION_COL_X + 90} 
                    y={y + 98} 
                    textAnchor="middle" 
                    fill="#555" 
                    fontSize="11"
                    fontFamily="'IBM Plex Sans', sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {connectedCount} features
                  </text>
                </g>
              );
            })}

            {/* Foundation Dependencies */}
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#444" />
              </marker>
            </defs>
            
            {activeFoundations.includes('F0') && activeFoundations.includes('F1') && (
              <path
                d={`M ${FOUNDATION_COL_X + 90} ${ROW_START_Y + 100 + FOUNDATION_HEIGHT + 12} 
                    L ${FOUNDATION_COL_X + 90} ${ROW_START_Y + 100 + FOUNDATION_HEIGHT + FOUNDATION_GAP - 12}`}
                stroke="#444"
                strokeWidth="2"
                strokeDasharray="6,4"
                markerEnd="url(#arrowhead)"
              />
            )}
            {activeFoundations.includes('F1') && activeFoundations.includes('F2') && (
              <path
                d={`M ${FOUNDATION_COL_X + 90} ${ROW_START_Y + 100 + (FOUNDATION_HEIGHT + FOUNDATION_GAP) + FOUNDATION_HEIGHT + 12} 
                    L ${FOUNDATION_COL_X + 90} ${ROW_START_Y + 100 + (FOUNDATION_HEIGHT + FOUNDATION_GAP) * 2 - 12}`}
                stroke="#444"
                strokeWidth="2"
                strokeDasharray="6,4"
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Feature Nodes */}
            {filteredFeatures.map((feature) => {
              const phaseIndex = activePhases.indexOf(feature.phase);
              if (phaseIndex === -1) return null;
              
              const featuresInPhase = featuresByPhase[feature.phase];
              const indexInPhase = featuresInPhase.indexOf(feature);
              const row = Math.floor(indexInPhase / FEATURES_PER_ROW);
              const col = indexInPhase % FEATURES_PER_ROW;
              
              const phaseY = getPhaseY(phaseIndex);
              const x = FEATURE_COL_X + col * (FEATURE_WIDTH + FEATURE_GAP_X);
              const y = phaseY + 10 + row * (FEATURE_HEIGHT + FEATURE_GAP_Y);
              const isSelected = selectedFeature?.id === feature.id;
              const isHovered = hoveredNode === `feature-${feature.id}`;
              const statusStyle = STATUS_STYLES[feature.status];
              const phaseColor = PHASE_COLORS[feature.phase];
              
              return (
                <g key={feature.id}>
                  <rect
                    x={x}
                    y={y}
                    width={FEATURE_WIDTH}
                    height={FEATURE_HEIGHT}
                    rx="6"
                    fill={isSelected ? '#151515' : isHovered ? '#111' : '#0a0a0a'}
                    stroke={isHovered || isSelected ? phaseColor : '#222'}
                    strokeWidth={isHovered || isSelected ? 2 : 1}
                    style={{ 
                      cursor: 'pointer', 
                      transition: 'all 0.15s',
                      filter: isHovered ? `drop-shadow(0 0 6px ${phaseColor}60)` : 'none'
                    }}
                    onMouseEnter={() => setHoveredNode(`feature-${feature.id}`)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => setSelectedFeature(feature)}
                  />
                  
                  {/* Status indicator */}
                  <circle
                    cx={x + 16}
                    cy={y + 20}
                    r="5"
                    fill={statusStyle.color}
                    style={{ 
                      pointerEvents: 'none',
                      filter: statusStyle.glow !== 'none' ? `drop-shadow(${statusStyle.glow})` : 'none'
                    }}
                  />
                  
                  <text 
                    x={x + FEATURE_WIDTH / 2 + 8} 
                    y={y + 24} 
                    textAnchor="middle" 
                    fill="#e5e5e5" 
                    fontSize="12"
                    fontWeight="500"
                    fontFamily="'IBM Plex Sans', sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {feature.name.length > 22 ? feature.name.slice(0, 20) + '...' : feature.name}
                  </text>
                  
                  <text 
                    x={x + FEATURE_WIDTH / 2} 
                    y={y + 44} 
                    textAnchor="middle" 
                    fill="#666" 
                    fontSize="10"
                    fontFamily="'IBM Plex Sans', sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {feature.owner} · {feature.capability}
                  </text>
                  
                  {/* Foundation badges with colors */}
                  <g>
                    {feature.foundations.map((fd, fi) => (
                      <g key={fd}>
                        <rect
                          x={x + FEATURE_WIDTH / 2 - ((feature.foundations.length * 32) / 2) + fi * 32}
                          y={y + 54}
                          width="28"
                          height="16"
                          rx="3"
                          fill={`${FOUNDATION_COLORS[fd]}20`}
                          stroke={FOUNDATION_COLORS[fd]}
                          strokeWidth="1"
                          style={{ pointerEvents: 'none' }}
                        />
                        <text
                          x={x + FEATURE_WIDTH / 2 - ((feature.foundations.length * 32) / 2) + fi * 32 + 14}
                          y={y + 65}
                          textAnchor="middle"
                          fill={FOUNDATION_COLORS[fd]}
                          fontSize="9"
                          fontWeight="600"
                          fontFamily="'IBM Plex Mono', monospace"
                          style={{ pointerEvents: 'none' }}
                        >
                          {fd}
                        </text>
                      </g>
                    ))}
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detail Panel */}
        <div style={{
          ...styles.detailPanel,
          transform: selectedFeature ? 'translateX(0)' : 'translateX(100%)',
        }}>
          {selectedFeature && (
            <>
              <div style={styles.detailHeader}>
                <button onClick={() => setSelectedFeature(null)} style={styles.closeBtn}>←</button>
                <span style={{
                  ...styles.detailPhase,
                  color: PHASE_COLORS[selectedFeature.phase]
                }}>{selectedFeature.phase}</span>
              </div>
              
              <div style={styles.detailBody}>
                <h2 style={styles.detailTitle}>{selectedFeature.name}</h2>
                <p style={styles.detailDesc}>{selectedFeature.detail}</p>
                
                <div style={styles.detailMeta}>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Status</span>
                    <span style={{
                      ...styles.metaValue,
                      color: STATUS_STYLES[selectedFeature.status].color
                    }}>{selectedFeature.status}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Owner</span>
                    <span style={styles.metaValue}>{selectedFeature.owner}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Capability</span>
                    <span style={styles.metaValue}>{selectedFeature.capability}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Foundation Required</span>
                    <span style={{
                      ...styles.metaValue,
                      color: FOUNDATION_COLORS[selectedFeature.foundationRequired]
                    }}>{selectedFeature.foundationRequired}</span>
                  </div>
                </div>

                <div style={styles.foundationSection}>
                  <span style={styles.metaLabel}>Contributes to</span>
                  <div style={styles.foundationList}>
                    {selectedFeature.foundations.map(fd => (
                      <div key={fd} style={{
                        ...styles.foundationItem,
                        borderColor: `${FOUNDATION_COLORS[fd]}40`
                      }}>
                        <span style={{
                          ...styles.foundationName,
                          color: FOUNDATION_COLORS[fd]
                        }}>{fd}</span>
                        <span style={styles.foundationDesc}>
                          {fd === 'F0' ? 'Core Infrastructure' : fd === 'F1' ? 'Data Platform' : 'Intelligence Layer'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button style={styles.airtableBtn}>
                  Open in Airtable →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div style={styles.legend}>
        <div style={styles.legendContent}>
          <div style={styles.legendSection}>
            <span style={styles.legendTitle}>Status</span>
            {Object.entries(STATUS_STYLES).map(([status, style]) => (
              <div key={status} style={styles.legendItem}>
                <span style={{ ...styles.legendDot, backgroundColor: style.color }} />
                <span>{status}</span>
              </div>
            ))}
          </div>
          <div style={styles.legendSection}>
            <span style={styles.legendTitle}>Foundation</span>
            {FOUNDATIONS.map(fd => (
              <div key={fd} style={styles.legendItem}>
                <span style={{ 
                  ...styles.legendBox, 
                  borderColor: FOUNDATION_COLORS[fd],
                  color: FOUNDATION_COLORS[fd]
                }}>{fd}</span>
                <span>{fd === 'F0' ? 'Core Infrastructure' : fd === 'F1' ? 'Data Platform' : 'Intelligence Layer'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0a0a0a',
    color: '#e5e5e5',
    fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    fontSize: '14px',
    lineHeight: 1.6,
  },
  header: {
    borderBottom: '1px solid #1a1a1a',
  },
  headerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '32px 48px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {},
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 600,
    letterSpacing: '-0.02em',
    color: '#fff',
    fontFamily: "'IBM Plex Sans', sans-serif",
  },
  subtitle: {
    margin: '6px 0 0 0',
    fontSize: '13px',
    color: '#666',
    fontWeight: 400,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  refreshInfo: {
    fontSize: '12px',
    color: '#444',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  refreshBtn: {
    padding: '12px 24px',
    backgroundColor: 'transparent',
    border: '1px solid #333',
    color: '#888',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    transition: 'all 0.2s',
  },
  filtersContainer: {
    borderBottom: '1px solid #1a1a1a',
    backgroundColor: '#050505',
  },
  filtersContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px 48px',
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '36px',
    alignItems: 'flex-end',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  filterLabel: {
    fontSize: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: '#555',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  searchInput: {
    padding: '12px 16px',
    backgroundColor: '#0a0a0a',
    border: '1px solid #222',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '13px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    width: '220px',
    outline: 'none',
  },
  chipGroup: {
    display: 'flex',
    gap: '8px',
  },
  chip: {
    padding: '10px 16px',
    border: '1px solid #333',
    borderRadius: '6px',
    backgroundColor: 'transparent',
    color: '#888',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: "'IBM Plex Mono', monospace",
    fontWeight: 500,
  },
  select: {
    padding: '10px 14px',
    backgroundColor: '#0a0a0a',
    border: '1px solid #222',
    borderRadius: '6px',
    color: '#ccc',
    fontSize: '12px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    minWidth: '140px',
    height: '90px',
  },
  clearBtn: {
    padding: '12px 20px',
    backgroundColor: 'transparent',
    border: '1px solid #444',
    color: '#888',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    alignSelf: 'flex-end',
  },
  filterStats: {
    marginTop: '20px',
    fontSize: '12px',
    color: '#444',
  },
  mainContent: {
    display: 'flex',
    position: 'relative',
    overflow: 'hidden',
  },
  flowContainer: {
    flex: 1,
    padding: '48px',
    overflowX: 'auto',
  },
  flowSvg: {
    width: '100%',
    minWidth: '1100px',
  },
  columnLabel: {
    fill: '#444',
    fontSize: '11px',
    letterSpacing: '0.2em',
    fontWeight: 600,
    fontFamily: "'IBM Plex Mono', monospace",
  },
  detailPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '400px',
    backgroundColor: '#0a0a0a',
    borderLeft: '1px solid #1a1a1a',
    transition: 'transform 0.3s ease',
    overflowY: 'auto',
  },
  detailHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '24px 32px',
    borderBottom: '1px solid #1a1a1a',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#666',
    fontSize: '20px',
    cursor: 'pointer',
    padding: 0,
    fontFamily: "'IBM Plex Sans', sans-serif",
  },
  detailPhase: {
    fontSize: '14px',
    fontWeight: 600,
    letterSpacing: '0.05em',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  detailBody: {
    padding: '32px',
  },
  detailTitle: {
    margin: '0 0 20px 0',
    fontSize: '20px',
    fontWeight: 600,
    color: '#fff',
    lineHeight: 1.4,
    fontFamily: "'IBM Plex Sans', sans-serif",
  },
  detailDesc: {
    color: '#888',
    fontSize: '14px',
    lineHeight: 1.8,
    marginBottom: '32px',
  },
  detailMeta: {
    marginBottom: '32px',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '14px 0',
    borderBottom: '1px solid #1a1a1a',
  },
  metaLabel: {
    fontSize: '12px',
    color: '#555',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  metaValue: {
    fontSize: '13px',
    color: '#ccc',
    fontWeight: 500,
  },
  foundationSection: {
    marginBottom: '32px',
  },
  foundationList: {
    marginTop: '16px',
  },
  foundationItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '14px 0',
    borderBottom: '1px solid #1a1a1a',
  },
  foundationName: {
    fontSize: '16px',
    fontWeight: 600,
    fontFamily: "'IBM Plex Mono', monospace",
    minWidth: '40px',
  },
  foundationDesc: {
    fontSize: '12px',
    color: '#666',
  },
  airtableBtn: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#111',
    border: '1px solid #222',
    color: '#ccc',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    fontFamily: "'IBM Plex Sans', sans-serif",
    marginTop: '16px',
    transition: 'all 0.2s',
  },
  legend: {
    borderTop: '1px solid #1a1a1a',
    backgroundColor: '#050505',
  },
  legendContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px 48px',
    display: 'flex',
    gap: '56px',
  },
  legendSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  legendTitle: {
    fontSize: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: '#444',
    marginRight: '8px',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '12px',
    color: '#666',
  },
  legendDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  legendBox: {
    padding: '3px 8px',
    backgroundColor: 'transparent',
    border: '1px solid',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 600,
    fontFamily: "'IBM Plex Mono', monospace",
  },
};
