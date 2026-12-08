import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import { Assessment, Download, Refresh } from '@mui/icons-material';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import * as XLSX from 'xlsx';
import ep1 from '../api/ep1';
import global1 from './global1';

const palette = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#475569'];

const reportConfigs = {
    pr: {
        title: 'Purchase Request Report',
        subtitle: 'Date-wise and monthly PR analysis with assignment, creator, item, store, and status details.',
        endpoint: '/api/v2/getprreportds2',
        fileName: 'Purchase_Request_Report',
        amountKey: null,
        summary: [
            ['Total PR', 'totalPR'],
            ['Total Quantity', 'totalQuantity'],
            ['Assigned', 'assignedCount'],
            ['Unassigned', 'unassignedCount']
        ],
        charts: [
            ['PR Trend', 'timeline', 'count'],
            ['Status', 'status', 'count'],
            ['Assigned To', 'assignedTo', 'count'],
            ['Created By', 'createdBy', 'count']
        ],
        columns: [
            ['PR No', (row) => row.prnumber || row._id],
            ['Item', (row) => row.itemname],
            ['Item Code', (row) => row.itemcode],
            ['Qty', (row) => row.quantity],
            ['Unit', (row) => row.unit],
            ['Status', (row) => row.reqstatus],
            ['Assigned To', (row) => row.assignedToName || row.assignedTo],
            ['Assigned Date', (row) => formatDate(row.assignedDate)],
            ['Created By', (row) => row.name || row.user],
            ['Created Date', (row) => formatDate(row.reqdate)],
            ['Store', (row) => row.store || row.storeid],
            ['Department', (row) => row.departmentname],
            ['Category', (row) => row.category],
            ['Remarks', (row) => row.prRemarks || row.remarks || row.holdreason || row.rejectreason]
        ]
    },
    po: {
        title: 'Purchase Order Report',
        subtitle: 'Date-wise and monthly PO analysis with vendor, creator, value, item, store, department, and status details.',
        endpoint: '/api/v2/getporeportds2',
        fileName: 'Purchase_Order_Report',
        amountKey: 'amount',
        summary: [
            ['Total PO', 'totalPO'],
            ['Total Amount', 'totalAmount', 'currency'],
            ['Items', 'totalItems'],
            ['Quantity', 'totalQuantity']
        ],
        charts: [
            ['PO Amount Trend', 'timeline', 'amount'],
            ['Status', 'status', 'count'],
            ['Vendor', 'vendor', 'count'],
            ['Created By', 'createdBy', 'count']
        ],
        columns: [
            ['PO No', (row) => row.poid || row._id],
            ['Vendor', (row) => row.vendor || row.vendorid],
            ['PO Type', (row) => row.poType],
            ['Status', (row) => row.postatus],
            ['Amount', (row) => formatCurrency(row.reportAmount)],
            ['Items', (row) => row.itemCount],
            ['Qty', (row) => row.itemQuantity],
            ['Created By', (row) => row.creatorName || row.name || row.user],
            ['Created Date', (row) => formatDate(row.createdAt || row.updatedate)],
            ['Store', (row) => row.storename || row.storeid],
            ['Department', (row) => row.departmentname],
            ['Delivery Type', (row) => row.deliveryType],
            ['Description', (row) => row.description]
        ]
    }
};

function formatDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-GB');
}

function formatCurrency(value) {
    return `₹ ${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function formatValue(value, type) {
    if (type === 'currency') return formatCurrency(value);
    return Number(value || 0).toLocaleString('en-IN');
}

const defaultFilters = {
    groupBy: 'daily',
    fromDate: '',
    toDate: '',
    month: '',
    status: ''
};

function PurchaseReportPage({ type }) {
    const config = reportConfigs[type];
    const [filters, setFilters] = useState(defaultFilters);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const colid = global1.colid || global1.colid1;

    const params = useMemo(() => {
        const clean = { colid, groupBy: filters.groupBy };
        Object.entries(filters).forEach(([key, value]) => {
            if (value && key !== 'groupBy') clean[key] = value;
        });
        return clean;
    }, [colid, filters]);

    const fetchReport = async () => {
        if (!colid) {
            setError('Missing college information.');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const response = await ep1.get(config.endpoint, { params });
            if (response.data.success) {
                setReport(response.data);
            } else {
                setError(response.data.message || 'Unable to generate report.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to generate report.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type]);

    const updateFilter = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
            ...(key === 'month' && value ? { fromDate: '', toDate: '' } : {}),
            ...((key === 'fromDate' || key === 'toDate') && value ? { month: '' } : {})
        }));
    };

    const exportExcel = () => {
        const data = report?.data || [];
        if (!data.length) {
            alert('No data to export');
            return;
        }

        const rows = data.map((row, index) => {
            const out = { 'Sr.No': index + 1 };
            config.columns.forEach(([label, getter]) => {
                out[label] = getter(row) || '-';
            });
            return out;
        });

        const worksheet = XLSX.utils.json_to_sheet(rows);
        worksheet['!cols'] = Object.keys(rows[0] || {}).map(() => ({ wch: 18 }));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, config.title);
        XLSX.writeFile(workbook, `${config.fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    const rows = report?.data || [];

    return (
        <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Assessment color="primary" /> {config.title}
                    </Typography>
                    <Typography color="text.secondary">{config.subtitle}</Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Button variant="outlined" startIcon={<Refresh />} onClick={fetchReport} disabled={loading}>
                        Generate
                    </Button>
                    <Button variant="contained" startIcon={<Download />} onClick={exportExcel} disabled={!rows.length}>
                        Excel
                    </Button>
                </Stack>
            </Stack>

            <Paper sx={{ p: 2, mb: 2 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={2}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Report Type</InputLabel>
                            <Select label="Report Type" value={filters.groupBy} onChange={(e) => updateFilter('groupBy', e.target.value)}>
                                <MenuItem value="daily">Date Wise</MenuItem>
                                <MenuItem value="monthly">Monthly</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField fullWidth size="small" type="date" label="From Date" InputLabelProps={{ shrink: true }} value={filters.fromDate} onChange={(e) => updateFilter('fromDate', e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField fullWidth size="small" type="date" label="To Date" InputLabelProps={{ shrink: true }} value={filters.toDate} onChange={(e) => updateFilter('toDate', e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField fullWidth size="small" type="month" label="Month" InputLabelProps={{ shrink: true }} value={filters.month} onChange={(e) => updateFilter('month', e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField fullWidth size="small" label="Status" value={filters.status} onChange={(e) => updateFilter('status', e.target.value)} placeholder="Approved/Pending" />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <Button fullWidth variant="text" onClick={() => setFilters(defaultFilters)}>
                            Clear Filters
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                    <CircularProgress />
                </Box>
            )}

            {!loading && report && (
                <>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                        {config.summary.map(([label, key, formatter]) => (
                            <Grid item xs={12} sm={6} md={3} key={key}>
                                <Card variant="outlined">
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">{label}</Typography>
                                        <Typography variant="h5" fontWeight={700}>{formatValue(report.summary?.[key], formatter)}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                        {config.charts.map(([title, key, dataKey], index) => (
                            <Grid item xs={12} md={6} key={key}>
                                <Paper sx={{ p: 2, height: 330 }}>
                                    <Typography variant="h6" sx={{ mb: 1 }}>{title}</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <ResponsiveContainer width="100%" height={240}>
                                        {index === 1 ? (
                                            <PieChart>
                                                <Pie data={report.charts?.[key] || []} dataKey={dataKey} nameKey="name" outerRadius={86} label>
                                                    {(report.charts?.[key] || []).map((entry, cellIndex) => (
                                                        <Cell key={entry.name} fill={palette[cellIndex % palette.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        ) : (
                                            <BarChart data={report.charts?.[key] || []}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                                <YAxis />
                                                <Tooltip formatter={(value) => dataKey === 'amount' ? formatCurrency(value) : value} />
                                                <Bar dataKey={dataKey} fill={palette[index % palette.length]} />
                                            </BarChart>
                                        )}
                                    </ResponsiveContainer>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>

                    <Paper sx={{ p: 2 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                            <Typography variant="h6">Detailed Records</Typography>
                            <Typography variant="body2" color="text.secondary">Rows: {rows.length}</Typography>
                        </Stack>
                        <TableContainer sx={{ maxHeight: 520 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Sr.No</TableCell>
                                        {config.columns.map(([label]) => (
                                            <TableCell key={label}>{label}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map((row, index) => (
                                        <TableRow hover key={row._id || index}>
                                            <TableCell>{index + 1}</TableCell>
                                            {config.columns.map(([label, getter]) => (
                                                <TableCell key={label}>{getter(row) || '-'}</TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        {!rows.length && <Alert severity="info" sx={{ mt: 2 }}>No records found for the selected filter.</Alert>}
                    </Paper>
                </>
            )}
        </Box>
    );
}

export function PurchasePRReportds2() {
    return <PurchaseReportPage type="pr" />;
}

export function PurchasePOReportds2() {
    return <PurchaseReportPage type="po" />;
}
