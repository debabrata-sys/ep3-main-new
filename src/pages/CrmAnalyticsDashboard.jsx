import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  ArrowForward as ArrowForwardIcon,
  AssignmentTurnedIn as ApplicationsIcon,
  BarChart as BarChartIcon,
  Cancel as LostIcon,
  CheckCircle as ConfirmedIcon,
  Dashboard as DashboardIcon,
  EmojiEvents as TargetIcon,
  MonetizationOn as FeesIcon,
  People as PeopleIcon,
  PhoneMissed as PendingIcon,
  Refresh as RefreshIcon,
  TrendingUp as ConversionIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import ep1 from '../api/ep1';
import global1 from './global1';
import { menuitemscrm } from './menucrm';

const COLORS = ['#2563eb', '#059669', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#ea580c'];

const numberValue = (value) => Number(value || 0);
const fmtNumber = (value) => numberValue(value).toLocaleString('en-IN');
const fmtCurrency = (value) => `Rs. ${numberValue(value).toLocaleString('en-IN')}`;
const fmtPct = (value) => `${numberValue(value).toFixed(1)}%`;
const itemName = (item, fallback = 'Not specified') => item?._id || item?.name || item?.stage || fallback;
const shortLabel = (value, fallback = 'Unknown') => {
  const text = String(value || fallback);
  return text.includes('@') ? text.split('@')[0] : text;
};
const isoDate = (date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
};
const sumBy = (rows = [], keyFn, valueFn = () => 1) => {
  const map = {};
  rows.forEach((row) => {
    const key = keyFn(row) || 'Unknown';
    map[key] = (map[key] || 0) + numberValue(valueFn(row));
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

const buildDashboardQuery = () => {
  const params = new URLSearchParams();
  params.set('colid', String(global1.colid || ''));
  params.set('user', global1.user || '');
  params.set('role', global1.role || 'Admin');
  return params.toString();
};

const KpiCard = ({ title, value, subtitle, icon, color }) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      border: '1px solid #e2e8f0',
      borderRadius: 2,
      borderTop: `4px solid ${color}`,
      bgcolor: '#fff',
    }}
  >
    <CardContent sx={{ p: 2.5 }}>
      <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography sx={{ color: '#64748b', fontSize: 12, fontWeight: 800, textTransform: 'uppercase' }}>
            {title}
          </Typography>
          <Typography sx={{ color: '#0f172a', fontSize: 28, fontWeight: 900, lineHeight: 1.25, mt: 0.75 }}>
            {value}
          </Typography>
          <Typography sx={{ color: '#64748b', fontSize: 13, mt: 0.75 }}>
            {subtitle}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            bgcolor: `${color}14`,
            color,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {icon}
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const Section = ({ title, subtitle, children, action }) => (
  <Paper elevation={0} sx={{ p: 2.5, border: '1px solid #e2e8f0', borderRadius: 2, height: '100%' }}>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 2 }}>
      <Box>
        <Typography sx={{ fontSize: 17, color: '#0f172a', fontWeight: 900 }}>{title}</Typography>
        {subtitle && <Typography sx={{ color: '#64748b', fontSize: 13, mt: 0.25 }}>{subtitle}</Typography>}
      </Box>
      {action}
    </Stack>
    {children}
  </Paper>
);

const EmptyState = ({ label = 'No data available' }) => (
  <Box sx={{ height: '100%', minHeight: 220, display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
    <Stack alignItems="center" spacing={1}>
      <BarChartIcon />
      <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{label}</Typography>
    </Stack>
  </Box>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Paper elevation={3} sx={{ p: 1.25, borderRadius: 1.5 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#0f172a', mb: 0.5 }}>{label}</Typography>
      {payload.map((entry) => (
        <Typography key={entry.dataKey} sx={{ fontSize: 12, color: entry.color || '#334155' }}>
          {entry.name}: {fmtNumber(entry.value)}
        </Typography>
      ))}
    </Paper>
  );
};

const ReportGraphCard = ({ title, subtitle, path, children }) => {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: '1px solid #e2e8f0',
        borderRadius: 2,
        height: '100%',
        minHeight: 400,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5} sx={{ mb: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ color: '#0f172a', fontWeight: 900, fontSize: 16 }}>{title}</Typography>
          <Typography sx={{ color: '#64748b', fontSize: 12, mt: 0.25 }}>{subtitle}</Typography>
        </Box>
        <Button
          size="small"
          endIcon={<ArrowForwardIcon />}
          onClick={() => navigate(path)}
          sx={{ whiteSpace: 'nowrap', fontWeight: 800, textTransform: 'none' }}
        >
          Open
        </Button>
      </Stack>
      <Box sx={{ flex: 1, minHeight: 300 }}>
        {children}
      </Box>
    </Paper>
  );
};

export default function CrmAnalyticsDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [reportData, setReportData] = useState({});
  const [loading, setLoading] = useState(true);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    if (!global1.colid) {
      setError('Unable to load CRM analytics because colid is missing from the current session.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await ep1.get(`/api/v2/getcrmhdashboard?${buildDashboardQuery()}`);
      if (res.data?.success) {
        setData(res.data.data || {});
      } else {
        setError(res.data?.message || 'Failed to load CRM analytics.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Network error while loading CRM analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchReportGraphs = useCallback(async () => {
    if (!global1.colid) {
      setReportData({});
      return;
    }

    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 13);
    const startDate = isoDate(start);
    const endDate = isoDate(today);
    const colid = global1.colid;

    const requests = [
      ['leadStatus', ep1.post('/api/v2/crmds/lead-status-stage-report', { counselor: 'ALL', startDate: '', endDate: '', colid })],
      ['counsellor', ep1.post('/api/v2/crmds/counsellor-performance-report', { startDate: '', endDate: '', colid })],
      ['dailyCalling', ep1.post('/api/v2/crmds/daily-calling-report', { startDate, endDate, colid })],
      ['untouched', ep1.post('/api/v2/crmds/untouched-leads-report', { counselor: 'ALL', colid })],
      ['followUpDue', ep1.post('/api/v2/crmds/follow-up-due-report', { counselor: 'ALL', startDate: '', endDate: '', colid })],
      ['sourceWise', ep1.post('/api/v2/crmds/sourcewise-enhanced-report', { startDate: '', endDate: '', colid })],
      ['conversion', ep1.post('/api/v2/crmds/conversion-report', { startDate: '', endDate: '', colid })],
      ['coursePipeline', ep1.post('/api/v2/crmds/coursewise-pipeline-report', { colid, startDate: '', endDate: '', pipelineStage: 'ALL' })],
    ];

    try {
      setReportsLoading(true);
      const results = await Promise.allSettled(requests.map(([, request]) => request));
      const nextData = {};

      results.forEach((result, index) => {
        const key = requests[index][0];
        nextData[key] = result.status === 'fulfilled' ? result.value?.data || {} : {};
      });

      setReportData(nextData);
    } finally {
      setReportsLoading(false);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    fetchDashboard();
    fetchReportGraphs();
  }, [fetchDashboard, fetchReportGraphs]);

  useEffect(() => {
    fetchDashboard();
    fetchReportGraphs();
  }, [fetchDashboard, fetchReportGraphs]);

  const prepared = useMemo(() => {
    const totalLeads = numberValue(data?.totalLeads);
    const applications = numberValue(data?.applicationsSubmittedCount);
    const confirmed = numberValue(data?.confirmedAdmissionsCount);
    const closed = numberValue(data?.closeLeadCount);
    const overdue = numberValue(data?.overdueFollowupsCount);
    const pending3Days = numberValue(data?.followUpAging?.pending3Days);
    const totalFees = numberValue(data?.totalFeesCollected);
    const balance = numberValue(data?.ledgerFinancials?.totalBalance);
    const target = numberValue(data?.targetVsAchieved?.target);
    const achieved = numberValue(data?.targetVsAchieved?.achieved);

    const funnel = (data?.funnelData || []).map((row) => ({
      name: row.stage || row.name || 'Unknown',
      value: numberValue(row.count ?? row.value),
    }));

    const sources = (data?.sourcePerformance || []).map((row) => ({
      name: itemName(row),
      leads: numberValue(row.count),
      conversions: numberValue(row.conversions),
      conversionRate: numberValue(row.conversionRate),
    }));

    const courses = (data?.courseWiseAdmissions || [])
      .map((row) => ({
        name: itemName(row),
        value: numberValue(row.count),
      }))
      .filter((row) => row.value > 0);

    const cities = (data?.leadsByCity || []).map((row) => ({
      name: itemName(row),
      leads: numberValue(row.count),
    }));

    const pipeline = (data?.pipelineStageBreakdown || []).map((row) => ({
      name: itemName(row),
      count: numberValue(row.count),
      lastChanged: row.lastChanged,
    }));

    const counsellors = (data?.counsellorPerformance || []).map((row) => ({
      name: itemName(row, 'Unassigned'),
      leads: numberValue(row.leadsCount),
      hot: numberValue(row.hotLeads),
      conversions: numberValue(row.conversions),
      conversionRate: numberValue(row.leadsCount) > 0 ? (numberValue(row.conversions) / numberValue(row.leadsCount)) * 100 : 0,
    }));

    const leadStatusGraph = (reportData.leadStatus?.summary || [])
      .map((row) => ({
        name: row.pipelineStage || row.stage || 'Unknown',
        leads: numberValue(row.noOfLeads ?? row.count),
      }))
      .filter((row) => row.leads > 0)
      .slice(0, 8);
    const leadStatusPreview = leadStatusGraph.length
      ? leadStatusGraph
      : pipeline.filter((row) => row.count > 0).slice(0, 8).map((row) => ({ name: row.name, leads: row.count }));

    const counsellorSummary = reportData.counsellor?.summary || [];
    const counsellorStageTotals = {};
    counsellorSummary.forEach((row) => {
      Object.entries(row.stageCounts || {}).forEach(([stage, count]) => {
        counsellorStageTotals[stage] = (counsellorStageTotals[stage] || 0) + numberValue(count);
      });
    });
    const counsellorStages = Object.entries(counsellorStageTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([stage]) => stage);
    const counsellorGraph = (counsellorSummary.length ? counsellorSummary : counsellors)
      .map((row) => {
        if (row.stageCounts) {
          const nextRow = {
            counsellor: shortLabel(row.counsellor || row.name, 'Unassigned'),
            totalLeads: numberValue(row.totalLeads ?? row.leads),
          };
          counsellorStages.forEach((stage) => {
            nextRow[stage] = numberValue(row.stageCounts?.[stage]);
          });
          return nextRow;
        }
        return {
          counsellor: shortLabel(row.name, 'Unassigned'),
          leads: numberValue(row.leads),
          hot: numberValue(row.hot),
          conversions: numberValue(row.conversions),
        };
      })
      .filter((row) => numberValue(row.totalLeads ?? row.leads) > 0)
      .slice(0, 8);

    const dailyStages = (reportData.dailyCalling?.activeStages || []).filter(Boolean).slice(0, 3);
    const dailyMap = {};
    (reportData.dailyCalling?.summary || []).forEach((row) => {
      const key = row.date || 'Unknown';
      dailyMap[key] = dailyMap[key] || { date: key, calls: 0 };
      dailyMap[key].calls += numberValue(row.callsDone);
      dailyStages.forEach((stage) => {
        dailyMap[key][stage] = numberValue(dailyMap[key][stage]) + numberValue(row.stageCounts?.[stage]);
      });
    });
    const dailyCallingGraph = Object.values(dailyMap).sort((a, b) => String(a.date).localeCompare(String(b.date)));

    const untouchedBins = [
      { name: '1-3 Days', value: 0 },
      { name: '4-7 Days', value: 0 },
      { name: '7+ Days', value: 0 },
    ];
    (reportData.untouched?.data || []).forEach((row) => {
      const days = numberValue(row.daysPending);
      if (days <= 3) untouchedBins[0].value += 1;
      else if (days <= 7) untouchedBins[1].value += 1;
      else untouchedBins[2].value += 1;
    });
    if (!untouchedBins.some((row) => row.value > 0)) {
      untouchedBins[0].value = numberValue(data?.followUpAging?.notContacted24h);
      untouchedBins[1].value = numberValue(data?.followUpAging?.pending3Days);
      untouchedBins[2].value = numberValue(data?.followUpAging?.inactive7Days);
    }

    const followUpDueGraph = sumBy(reportData.followUpDue?.data || [], (row) => row.status || 'Due')
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
    if (!followUpDueGraph.length && overdue > 0) {
      followUpDueGraph.push({ name: 'Overdue', value: overdue });
    }

    const sourceWiseGraph = (reportData.sourceWise?.summary || [])
      .map((row) => ({
        name: row.source || 'Unknown',
        leads: numberValue(row.leads),
        admissions: numberValue(row.admissions),
      }))
      .filter((row) => row.leads > 0 || row.admissions > 0)
      .slice(0, 8);
    const sourceWisePreview = sourceWiseGraph.length
      ? sourceWiseGraph
      : sources.slice(0, 8).map((row) => ({ name: row.name, leads: row.leads, admissions: row.conversions }));

    const conversionGraph = (reportData.conversion?.summary || [])
      .map((row) => ({
        counsellor: shortLabel(row.counsellor, 'Unassigned'),
        conversionPercent: numberValue(row.conversionPercent),
        admissions: numberValue(row.admissions),
        leads: numberValue(row.leads),
      }))
      .filter((row) => row.leads > 0 || row.admissions > 0 || row.conversionPercent > 0)
      .slice(0, 8);
    const conversionPreview = conversionGraph.length
      ? conversionGraph
      : counsellors.slice(0, 8).map((row) => ({
        counsellor: shortLabel(row.name, 'Unassigned'),
        conversionPercent: row.conversionRate,
        admissions: row.conversions,
        leads: row.leads,
      }));

    const courseStages = (reportData.coursePipeline?.allStages || []).filter(Boolean).slice(0, 4);
    const coursePipelineGraph = (reportData.coursePipeline?.summary || [])
      .map((row) => {
        const nextRow = {
          course: row.course || 'Unknown',
          total: numberValue(row.total),
        };
        courseStages.forEach((stage) => {
          nextRow[stage] = numberValue(row.stageCounts?.[stage]);
        });
        return nextRow;
      })
      .filter((row) => row.total > 0)
      .slice(0, 8);
    const coursePipelinePreview = coursePipelineGraph.length
      ? coursePipelineGraph
      : courses.slice(0, 8).map((row) => ({ course: row.name, total: row.value }));

    const reportGraphs = {
      leadStatus: leadStatusPreview,
      counsellor: counsellorGraph,
      counsellorStages,
      dailyCalling: dailyCallingGraph,
      dailyStages,
      untouched: untouchedBins,
      followUpDue: followUpDueGraph,
      sourceWise: sourceWisePreview,
      conversion: conversionPreview,
      coursePipeline: coursePipelinePreview,
      courseStages,
    };

    return {
      totalLeads,
      applications,
      confirmed,
      closed,
      overdue,
      pending3Days,
      totalFees,
      balance,
      target,
      achieved,
      conversionRate: totalLeads > 0 ? (confirmed / totalLeads) * 100 : 0,
      applicationRate: totalLeads > 0 ? (applications / totalLeads) * 100 : 0,
      targetRate: target > 0 ? (achieved / target) * 100 : 0,
      funnel,
      sources,
      courses,
      cities,
      pipeline,
      counsellors,
      reportGraphs,
    };
  }, [data, reportData]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
        <Stack alignItems="center" spacing={2}>
          <CircularProgress />
          <Typography sx={{ color: '#64748b', fontWeight: 700 }}>Loading CRM analytics...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          width: 300,
          minWidth: 300,
          flexShrink: 0,
          bgcolor: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          height: '100vh',
          position: 'sticky',
          top: 0,
          overflowY: 'auto',
          boxShadow: '2px 0 12px rgba(15, 23, 42, 0.05)',
        }}
      >
        {menuitemscrm()}
      </Box>

      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 3 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <DashboardIcon sx={{ color: '#2563eb' }} />
            <Typography sx={{ fontSize: { xs: 26, md: 32 }, fontWeight: 900, color: '#0f172a' }}>
              CRM Analytics Dashboard
            </Typography>
          </Stack>
          <Typography sx={{ color: '#64748b', mt: 0.5 }}>
            Dynamic lead, pipeline, source, admission, and fee performance for colid {global1.colid}.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={handleRefresh}>
            Refresh
          </Button>
          <Button variant="outlined" startIcon={<ViewIcon />} onClick={() => navigate('/dashboardcrmds')}>
            CRM Hub
          </Button>
          <Button variant="contained" onClick={() => navigate('/leadsds')}>
            View Leads
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Total Leads"
            value={fmtNumber(prepared.totalLeads)}
            subtitle={`Today ${fmtNumber(data?.timeBasedLeads?.today)} | Month ${fmtNumber(data?.timeBasedLeads?.month)} | Year ${fmtNumber(data?.timeBasedLeads?.year)}`}
            icon={<PeopleIcon />}
            color="#2563eb"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Applications"
            value={fmtNumber(prepared.applications)}
            subtitle={`${fmtPct(prepared.applicationRate)} of total leads`}
            icon={<ApplicationsIcon />}
            color="#0891b2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Confirmed Admissions"
            value={fmtNumber(prepared.confirmed)}
            subtitle={`${fmtPct(prepared.conversionRate)} lead to admission`}
            icon={<ConfirmedIcon />}
            color="#059669"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Target vs Achieved"
            value={`${fmtNumber(prepared.achieved)} / ${fmtNumber(prepared.target)}`}
            subtitle={`${fmtPct(prepared.targetRate)} achieved`}
            icon={<TargetIcon />}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Fees Collected"
            value={fmtCurrency(prepared.totalFees)}
            subtitle="From student ledger for this colid"
            icon={<FeesIcon />}
            color="#7c3aed"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Outstanding Balance"
            value={fmtCurrency(prepared.balance)}
            subtitle="Student ledger balance"
            icon={<ConversionIcon />}
            color="#ea580c"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Closed Leads"
            value={fmtNumber(prepared.closed)}
            subtitle="Admitted, converted, lost, or rejected"
            icon={<LostIcon />}
            color="#dc2626"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Follow-ups"
            value={fmtNumber(prepared.overdue)}
            subtitle={`${fmtNumber(prepared.pending3Days)} pending over 3 days`}
            icon={<PendingIcon />}
            color="#0d9488"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Section title="Lead Funnel" subtitle="Stage movement calculated from live CRM lead records.">
            <Box sx={{ height: 360 }}>
              {prepared.funnel.some((row) => row.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={prepared.funnel} margin={{ top: 10, right: 24, left: 0, bottom: 8 }}>
                    <defs>
                      <linearGradient id="funnelFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="value" name="Leads" stroke="#2563eb" strokeWidth={3} fill="url(#funnelFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState />
              )}
            </Box>
          </Section>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Section title="Source Performance" subtitle="Lead source totals and confirmed conversions.">
            <Box sx={{ height: 360 }}>
              {prepared.sources.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={prepared.sources.slice(0, 8)} layout="vertical" margin={{ top: 8, right: 18, left: 36, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend />
                    <Bar dataKey="leads" name="Leads" fill="#2563eb" radius={[0, 6, 6, 0]} />
                    <Bar dataKey="conversions" name="Admissions" fill="#059669" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState />
              )}
            </Box>
          </Section>
        </Grid>

        <Grid item xs={12} md={4}>
          <Section title="Course-wise Admissions" subtitle="Confirmed admissions by course.">
            <Box sx={{ height: 320 }}>
              {prepared.courses.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={prepared.courses.slice(0, 8)} dataKey="value" nameKey="name" innerRadius={62} outerRadius={102} paddingAngle={3}>
                      {prepared.courses.slice(0, 8).map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState />
              )}
            </Box>
          </Section>
        </Grid>

        <Grid item xs={12} md={4}>
          <Section title="Top Cities" subtitle="Lead distribution by city.">
            <Box sx={{ height: 320 }}>
              {prepared.cities.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={prepared.cities.slice(0, 8)} margin={{ top: 10, right: 10, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-20} textAnchor="end" height={58} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="leads" name="Leads" fill="#0891b2" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState />
              )}
            </Box>
          </Section>
        </Grid>

        <Grid item xs={12} md={4}>
          <Section title="Ledger Summary" subtitle="Fee totals from student ledger.">
            <Stack spacing={1.5}>
              {[
                ['Total Fee Amount', fmtCurrency(data?.ledgerFinancials?.totalAmount)],
                ['Collected', fmtCurrency(data?.ledgerFinancials?.totalPaid)],
                ['Balance', fmtCurrency(data?.ledgerFinancials?.totalBalance)],
                ['Concession', fmtCurrency(data?.ledgerFinancials?.totalConcession)],
                ['Ledger Entries', fmtNumber(data?.ledgerFinancials?.entries)],
              ].map(([label, value]) => (
                <Box key={label}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography sx={{ color: '#64748b', fontWeight: 700 }}>{label}</Typography>
                    <Typography sx={{ color: '#0f172a', fontWeight: 900 }}>{value}</Typography>
                  </Stack>
                  <Divider sx={{ mt: 1.25 }} />
                </Box>
              ))}
            </Stack>
          </Section>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Section title="Counsellor Performance" subtitle="Live lead ownership, hot leads, and admissions.">
            <TableContainer sx={{ maxHeight: 360 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Counsellor</TableCell>
                    <TableCell align="right">Leads</TableCell>
                    <TableCell align="right">Hot</TableCell>
                    <TableCell align="right">Admissions</TableCell>
                    <TableCell align="right">Conv.</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {prepared.counsellors.length ? prepared.counsellors.slice(0, 12).map((row) => (
                    <TableRow key={row.name} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{row.name}</TableCell>
                      <TableCell align="right">{fmtNumber(row.leads)}</TableCell>
                      <TableCell align="right">{fmtNumber(row.hot)}</TableCell>
                      <TableCell align="right">{fmtNumber(row.conversions)}</TableCell>
                      <TableCell align="right">
                        <Chip size="small" label={fmtPct(row.conversionRate)} color={row.conversionRate > 0 ? 'success' : 'default'} />
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <EmptyState label="No counsellor data available" />
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Section>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Section title="Pipeline Breakdown" subtitle="Current lead count in each pipeline stage.">
            <TableContainer sx={{ maxHeight: 360 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Pipeline Stage</TableCell>
                    <TableCell align="right">Leads</TableCell>
                    <TableCell align="right">Share</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {prepared.pipeline.length ? prepared.pipeline.slice(0, 14).map((row) => {
                    const share = prepared.totalLeads > 0 ? (row.count / prepared.totalLeads) * 100 : 0;
                    return (
                      <TableRow key={row.name} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{row.name}</TableCell>
                        <TableCell align="right">{fmtNumber(row.count)}</TableCell>
                        <TableCell align="right">{fmtPct(share)}</TableCell>
                      </TableRow>
                    );
                  }) : (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <EmptyState label="No pipeline data available" />
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Section>
        </Grid>

        <Grid item xs={12}>
          <Section title="CRM Reports Overview" subtitle="Graph previews from each detailed report. Open any report for the full data table and filters.">
            {reportsLoading && (
              <Typography sx={{ color: '#64748b', fontSize: 12, fontWeight: 700, mb: 1.5 }}>
                Refreshing report previews...
              </Typography>
            )}
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <ReportGraphCard title="Lead Status Report" subtitle="Lead count by current pipeline stage." path="/crm-lead-status-stage-report">
                  {prepared.reportGraphs.leadStatus.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.leadStatus} margin={{ top: 8, right: 12, left: 0, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-22} textAnchor="end" height={62} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="leads" name="Leads" fill="#2563eb" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-lead-status-stage-report')} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No lead status data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Counsellor Performance" subtitle="Counsellor-wise ownership and stage movement." path="/crm-counsellor-performance-report">
                  {prepared.reportGraphs.counsellor.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.counsellor} margin={{ top: 8, right: 12, left: 0, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="counsellor" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-20} textAnchor="end" height={60} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        {prepared.reportGraphs.counsellorStages.length ? prepared.reportGraphs.counsellorStages.map((stage, index) => (
                          <Bar key={stage} dataKey={stage} stackId="stages" fill={COLORS[index % COLORS.length]} radius={index === prepared.reportGraphs.counsellorStages.length - 1 ? [7, 7, 0, 0] : [0, 0, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-counsellor-performance-report')} />
                        )) : (
                          <>
                            <Bar dataKey="leads" name="Leads" fill="#2563eb" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-counsellor-performance-report')} />
                            <Bar dataKey="conversions" name="Admissions" fill="#059669" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-counsellor-performance-report')} />
                          </>
                        )}
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No counsellor data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Daily Calling Report" subtitle="Daily outreach trend for the latest activity window." path="/crm-daily-calling-report">
                  {prepared.reportGraphs.dailyCalling.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={prepared.reportGraphs.dailyCalling} margin={{ top: 8, right: 18, left: 0, bottom: 32 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Line type="monotone" dataKey="calls" name="Calls" stroke="#2563eb" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} onClick={() => navigate('/crm-daily-calling-report')} />
                        {prepared.reportGraphs.dailyStages.map((stage, index) => (
                          <Line key={stage} type="monotone" dataKey={stage} stroke={COLORS[(index + 1) % COLORS.length]} strokeWidth={2} dot={false} onClick={() => navigate('/crm-daily-calling-report')} />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No daily calling data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Untouched Lead Report" subtitle="Inactive leads grouped by pending days." path="/crm-untouched-leads-report">
                  {prepared.reportGraphs.untouched.some((row) => row.value > 0) ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={prepared.reportGraphs.untouched} dataKey="value" nameKey="name" innerRadius={62} outerRadius={104} paddingAngle={3} onClick={() => navigate('/crm-untouched-leads-report')}>
                          {prepared.reportGraphs.untouched.map((entry, index) => (
                            <Cell key={entry.name} fill={COLORS[(index + 2) % COLORS.length]} cursor="pointer" />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No untouched lead data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Follow-Up Due Report" subtitle="Due follow-ups grouped by current status." path="/crm-follow-up-due-report">
                  {prepared.reportGraphs.followUpDue.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.followUpDue} layout="vertical" margin={{ top: 8, right: 18, left: 42, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis dataKey="name" type="category" width={126} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="value" name="Follow-ups" fill="#dc2626" radius={[0, 7, 7, 0]} cursor="pointer" onClick={() => navigate('/crm-follow-up-due-report')} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No due follow-up data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Source Wise Report" subtitle="Lead source totals against admissions." path="/crm-sourcewise-enhanced-report">
                  {prepared.reportGraphs.sourceWise.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.sourceWise} margin={{ top: 8, right: 12, left: 0, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-22} textAnchor="end" height={62} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Bar dataKey="leads" name="Leads" fill="#2563eb" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-sourcewise-enhanced-report')} />
                        <Bar dataKey="admissions" name="Admissions" fill="#059669" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-sourcewise-enhanced-report')} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No source data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Conversion Report" subtitle="Counsellor-wise admission conversion percentage." path="/crm-conversion-report">
                  {prepared.reportGraphs.conversion.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.conversion} margin={{ top: 8, right: 12, left: 0, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="counsellor" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-20} textAnchor="end" height={60} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `${value}%`} />
                        <Tooltip formatter={(value) => [fmtPct(value), 'Conversion']} />
                        <Bar dataKey="conversionPercent" name="Conversion %" fill="#16a34a" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crm-conversion-report')} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No conversion data available" />
                  )}
                </ReportGraphCard>
              </Grid>

              <Grid item xs={12}>
                <ReportGraphCard title="Course Wise Pipeline" subtitle="Course-wise pipeline movement by stage." path="/crmds-course-wise-pipeline">
                  {prepared.reportGraphs.coursePipeline.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={prepared.reportGraphs.coursePipeline} margin={{ top: 8, right: 12, left: 0, bottom: 52 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-22} textAnchor="end" height={66} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        {prepared.reportGraphs.courseStages.length ? prepared.reportGraphs.courseStages.map((stage, index) => (
                          <Bar key={stage} dataKey={stage} stackId="courseStages" fill={COLORS[index % COLORS.length]} radius={index === prepared.reportGraphs.courseStages.length - 1 ? [7, 7, 0, 0] : [0, 0, 0, 0]} cursor="pointer" onClick={() => navigate('/crmds-course-wise-pipeline')} />
                        )) : (
                          <Bar dataKey="total" name="Leads" fill="#ea580c" radius={[7, 7, 0, 0]} cursor="pointer" onClick={() => navigate('/crmds-course-wise-pipeline')} />
                        )}
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState label="No course pipeline data available" />
                  )}
                </ReportGraphCard>
              </Grid>
            </Grid>
          </Section>
        </Grid>
      </Grid>
      </Box>
    </Box>
  );
}
