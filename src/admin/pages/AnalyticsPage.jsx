import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BarChart3,
  Users,
  Eye,
  Calendar,
  Activity,
  RefreshCw,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Compass,
  FileText,
  UserPlus,
  UserCheck
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const RANGE_OPTIONS = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
  { key: 'custom', label: 'Custom Range' }
];

const TrafficLineChart = ({ series = [] }) => {
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 760;
  const height = 260;
  const padLeft = 42;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const highest = series.reduce(
      (max, d) => Math.max(max, d.visitors || 0, d.pageViews || 0),
      0
    );
    return Math.max(4, Math.ceil(highest * 1.15));
  }, [series]);

  const points = useMemo(() => {
    if (!series.length) return [];
    const divisor = Math.max(1, series.length - 1);
    return series.map((d, i) => {
      const x = padLeft + (series.length === 1 ? plotW / 2 : (i / divisor) * plotW);
      const yVisitors = padTop + plotH - ((d.visitors || 0) / maxVal) * plotH;
      const yViews = padTop + plotH - ((d.pageViews || 0) / maxVal) * plotH;
      return { ...d, x, yVisitors, yViews };
    });
  }, [series, maxVal, plotW, plotH]);

  const visitorsPath = useMemo(() => {
    if (!points.length) return '';
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yVisitors.toFixed(1)}`).join(' ');
  }, [points]);

  const viewsPath = useMemo(() => {
    if (!points.length) return '';
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yViews.toFixed(1)}`).join(' ');
  }, [points]);

  const visitorsArea = useMemo(() => {
    if (!points.length) return '';
    const baseline = (padTop + plotH).toFixed(1);
    return `${visitorsPath} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`;
  }, [points, visitorsPath, plotH]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    val: Math.round(maxVal * t),
    y: padTop + plotH - t * plotH
  }));

  const labelStep = Math.max(1, Math.ceil(points.length / 8));
  const hovered = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="relative w-full">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#A020F0] shadow-[0_0_10px_rgba(160,32,240,0.7)]" />
            <span className="text-white/80 font-medium">Unique Visitors</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-white" />
            <span className="text-white/80 font-medium">Page Views</span>
          </div>
        </div>

        {hovered && (
          <div className="px-3 py-1.5 rounded-xl bg-[#050505] border border-[#292929] text-[11px] font-mono flex items-center gap-3">
            <span className="text-[#A1A1AA]">{hovered.date}</span>
            <span className="text-[#B84DFF] font-semibold">Visitors: {hovered.visitors}</span>
            <span className="text-white font-semibold">Views: {hovered.pageViews}</span>
          </div>
        )}
      </div>

      {points.length === 0 ? (
        <div className="h-60 flex items-center justify-center text-xs text-[#A1A1AA]">
          No traffic data recorded in this date range yet.
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[540px] h-64 select-none overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="purpleTrafficFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A020F0" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#A020F0" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="#292929"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  fill="#A1A1AA"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {tick.val}
                </text>
              </g>
            ))}

            {/* Soft Purple Area under Visitors Line */}
            <path d={visitorsArea} fill="url(#purpleTrafficFill)" />

            {/* Page Views Line (White) */}
            <path
              d={viewsPath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />

            {/* Unique Visitors Line (Purple) */}
            <path
              d={visitorsPath}
              fill="none"
              stroke="#A020F0"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Hover Guide Line */}
            {hovered && (
              <line
                x1={hovered.x}
                y1={padTop}
                x2={hovered.x}
                y2={padTop + plotH}
                stroke="#A020F0"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.6"
              />
            )}

            {/* Data Points & X-Axis Labels */}
            {points.map((p, idx) => {
              const isHovered = hoverIdx === idx;
              const showLabel = idx % labelStep === 0 || idx === points.length - 1;
              return (
                <g key={p.date}>
                  {showLabel && (
                    <text
                      x={p.x}
                      y={height - 10}
                      textAnchor="middle"
                      fill="#A1A1AA"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {p.label}
                    </text>
                  )}

                  {/* Visible dots */}
                  {(points.length <= 31 || isHovered) && (
                    <>
                      <circle
                        cx={p.x}
                        cy={p.yViews}
                        r={isHovered ? 4.5 : 2.5}
                        fill="#FFFFFF"
                      />
                      <circle
                        cx={p.x}
                        cy={p.yVisitors}
                        r={isHovered ? 5 : 3}
                        fill="#A020F0"
                        stroke="#FFFFFF"
                        strokeWidth={isHovered ? 1.5 : 0}
                      />
                    </>
                  )}

                  {/* Wide invisible hover hit column */}
                  <rect
                    x={p.x - plotW / Math.max(2, points.length * 2)}
                    y={padTop}
                    width={plotW / Math.max(1, points.length)}
                    height={plotH}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoverIdx(idx)}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};

const AnalyticsPage = () => {
  const { showNotification } = usePortfolio();

  const [range, setRange] = useState('7d');
  const [customStart, setCustomStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().slice(0, 10);
  });
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const params = new URLSearchParams({ range });
      if (range === 'custom') {
        params.set('start', customStart);
        params.set('end', customEnd);
      }

      const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to load analytics');
      }

      const json = await res.json();
      setReport(json);
    } catch (err) {
      showNotification(`Analytics Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [range, customStart, customEnd, showNotification]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const summary = report?.summary || {
    totalVisitors: 0,
    totalPageViews: 0,
    todayVisitors: 0,
    activeVisitors: 0,
    newVisitors: 0,
    returningVisitors: 0
  };

  const totalNewAndReturning = Math.max(1, summary.newVisitors + summary.returningVisitors);
  const newPct = Math.round((summary.newVisitors / totalNewAndReturning) * 100);
  const retPct = summary.newVisitors + summary.returningVisitors > 0 ? 100 - newPct : 0;

  const deviceIcon = (name) => {
    if (name === 'Mobile') return <Smartphone size={15} className="text-[#A020F0]" />;
    if (name === 'Tablet') return <Tablet size={15} className="text-[#A020F0]" />;
    return <Monitor size={15} className="text-[#A020F0]" />;
  };

  const statCards = [
    {
      title: 'TOTAL VISITORS',
      value: summary.totalVisitors,
      sub: 'All-time unique visitors',
      icon: Users,
      highlight: 'text-white'
    },
    {
      title: 'TOTAL PAGE VIEWS',
      value: summary.totalPageViews,
      sub: 'Includes repeat & SPA views',
      icon: Eye,
      highlight: 'text-[#A020F0]'
    },
    {
      title: "TODAY'S VISITORS",
      value: summary.todayVisitors,
      sub: 'Unique visitors today',
      icon: Calendar,
      highlight: 'text-white'
    },
    {
      title: 'CURRENTLY ACTIVE',
      value: summary.activeVisitors,
      sub: 'Browsing in last 5 mins',
      icon: Activity,
      highlight: 'text-[#B84DFF]',
      live: true
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Date Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#292929]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest text-[#A020F0] font-semibold">Live Telemetry</span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-[#A1A1AA]">Privacy-First Visitor Tracking</span>
          </div>
          <h2 className="font-bebas text-3xl sm:text-4xl text-white tracking-wide leading-none flex items-center gap-3">
            <BarChart3 size={28} className="text-[#A020F0]" />
            <span>WEBSITE ANALYTICS</span>
          </h2>
        </div>

        {/* Date Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0A0A0A] border border-[#292929]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                  range === opt.key
                    ? 'bg-[#A020F0] text-white shadow-[0_0_18px_rgba(160,32,240,0.35)]'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#111111] border border-[#292929] text-white text-xs font-mono focus:outline-none focus:border-[#A020F0]"
              />
              <span className="text-xs text-[#A1A1AA]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#111111] border border-[#292929] text-white text-xs font-mono focus:outline-none focus:border-[#A020F0]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="p-2.5 rounded-xl bg-[#111111] border border-[#292929] text-white/70 hover:text-[#A020F0] hover:border-[#A020F0]/50 transition-colors"
            title="Refresh Analytics"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* 4 Main Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="p-6 rounded-3xl bg-[#111111] border border-[#292929] hover:border-[#A020F0]/50 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-widest text-[#A1A1AA] font-semibold font-mono flex items-center gap-1.5">
                  {card.live && (
                    <span className="w-2 h-2 rounded-full bg-[#A020F0] animate-ping" />
                  )}
                  {card.title}
                </span>
                <div className="w-10 h-10 rounded-2xl bg-[#0A0A0A] border border-[#292929] flex items-center justify-center text-[#A020F0]">
                  <Icon size={18} />
                </div>
              </div>

              <div>
                <span className={`font-bebas text-5xl ${card.highlight} leading-none block`}>
                  {card.value}
                </span>
                <span className="text-xs text-[#A1A1AA] font-light mt-1 block">
                  {card.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Visitor Traffic Line Graph */}
      <div className="p-6 sm:p-7 rounded-3xl bg-[#111111] border border-[#292929]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-4 border-b border-[#292929]">
          <div>
            <h3 className="font-bebas text-2xl text-white tracking-wide">
              VISITOR TRAFFIC OVERVIEW
            </h3>
            <p className="text-xs text-[#A1A1AA]">
              Daily unique visitors and total page views ({report?.range?.start || ''} to {report?.range?.end || ''})
            </p>
          </div>
          <div className="text-xs font-mono text-[#A1A1AA]">
            Period Views: <strong className="text-white">{summary.rangePageViews || 0}</strong> • Visitors: <strong className="text-[#B84DFF]">{summary.rangeVisitors || 0}</strong>
          </div>
        </div>

        <TrafficLineChart series={report?.series || []} />
      </div>

      {/* Middle Breakdown Grid: New vs Returning, Sources, Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New vs Returning Visitors */}
        <div className="p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-5">
          <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-[#292929] pb-3">
            NEW VS RETURNING
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-white">
                <UserPlus size={15} className="text-[#A020F0]" />
                <span>New Visitors</span>
              </span>
              <span className="font-mono font-semibold text-white">
                {summary.newVisitors} ({newPct}%)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-white">
                <UserCheck size={15} className="text-white/70" />
                <span>Returning Visitors</span>
              </span>
              <span className="font-mono font-semibold text-[#A1A1AA]">
                {summary.returningVisitors} ({retPct}%)
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-[#050505] border border-[#292929] overflow-hidden flex">
              <div
                className="h-full bg-[#A020F0] transition-all duration-500"
                style={{ width: `${newPct}%` }}
              />
              <div
                className="h-full bg-white/80 transition-all duration-500"
                style={{ width: `${retPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Visitor Sources */}
        <div className="p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h3 className="font-bebas text-2xl text-white tracking-wide flex items-center gap-2">
              <Compass size={18} className="text-[#A020F0]" />
              <span>VISITOR SOURCES</span>
            </h3>
          </div>

          {(report?.sources || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA] py-4">No referral source data yet.</p>
          ) : (
            <div className="space-y-3">
              {report.sources.slice(0, 5).map((src) => (
                <div key={src.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white truncate pr-2">{src.name}</span>
                    <span className="font-mono text-[#A1A1AA] shrink-0">
                      {src.count} ({src.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#050505] overflow-hidden">
                    <div
                      className="h-full bg-[#A020F0] rounded-full"
                      style={{ width: `${Math.max(4, src.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Devices Breakdown */}
        <div className="p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h3 className="font-bebas text-2xl text-white tracking-wide">
              DEVICES BREAKDOWN
            </h3>
          </div>

          {(report?.devices || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA] py-4">No device data yet.</p>
          ) : (
            <div className="space-y-3">
              {report.devices.map((dev) => (
                <div key={dev.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-white">
                      {deviceIcon(dev.name)}
                      <span>{dev.name}</span>
                    </span>
                    <span className="font-mono text-[#A1A1AA]">
                      {dev.count} ({dev.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#050505] overflow-hidden">
                    <div
                      className="h-full bg-[#B84DFF] rounded-full"
                      style={{ width: `${Math.max(4, dev.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Most Visited Pages + Countries + Daily Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Visited Pages */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-4">
          <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-[#292929] pb-3 flex items-center gap-2">
            <FileText size={18} className="text-[#A020F0]" />
            <span>MOST VISITED PAGES</span>
          </h3>

          {(report?.topPages || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA] py-4">No page views recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#292929]">
              {report.topPages.map((pg) => (
                <div key={pg.path} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono text-white truncate" title={pg.path}>
                    {pg.path}
                  </span>
                  <div className="flex items-center gap-4 shrink-0 font-mono">
                    <span className="text-[#A1A1AA]">{pg.uniqueVisitors} uniq</span>
                    <span className="text-[#B84DFF] font-semibold">{pg.views} views</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Country Distribution */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-4">
          <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-[#292929] pb-3 flex items-center gap-2">
            <Globe size={18} className="text-[#A020F0]" />
            <span>COUNTRY DISTRIBUTION</span>
          </h3>

          {(report?.countries || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA] py-4">No country telemetry recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {report.countries.slice(0, 8).map((c) => (
                <div key={c.key} className="flex items-center justify-between text-xs py-1">
                  <span className="text-white">{c.name}</span>
                  <span className="font-mono text-[#A1A1AA]">
                    <strong className="text-white">{c.count}</strong> ({c.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Daily Visitor Statistics Table */}
      <div className="p-6 rounded-3xl bg-[#111111] border border-[#292929] space-y-4">
        <h3 className="font-bebas text-2xl text-white tracking-wide border-b border-[#292929] pb-3">
          DAILY VISITOR STATISTICS
        </h3>

        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] uppercase tracking-widest text-[#A1A1AA] border-b border-[#292929] sticky top-0 bg-[#111111]">
              <tr>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 px-4">Unique Visitors</th>
                <th className="py-2.5 px-4">Page Views</th>
                <th className="py-2.5 px-4">New</th>
                <th className="py-2.5 pl-4">Returning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292929]/60 font-mono">
              {(report?.dailyStats || []).map((row) => (
                <tr key={row.date} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-4 text-white">{row.date}</td>
                  <td className="py-2.5 px-4 text-[#B84DFF] font-semibold">{row.visitors}</td>
                  <td className="py-2.5 px-4 text-white">{row.pageViews}</td>
                  <td className="py-2.5 px-4 text-[#A1A1AA]">{row.newVisitors}</td>
                  <td className="py-2.5 pl-4 text-[#A1A1AA]">{row.returningVisitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
