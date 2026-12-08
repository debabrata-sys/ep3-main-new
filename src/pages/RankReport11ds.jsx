import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    Container,
    Grid,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import { useSnackbar } from 'notistack';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import ep1 from '../api/ep1';
import global1 from './global1';

const getActiveColid = () => (
    sessionStorage.getItem('colid') ||
    localStorage.getItem('colid') ||
    global1.colid
);

const isRealAcademicYear = (value) => {
    const normalized = String(value || '').trim().toUpperCase();
    return normalized && !['NA', 'N/A', 'NULL', 'NONE', 'UNDEFINED', '-'].includes(normalized);
};

const isClass11Semester = (value) => {
    const normalized = String(value || '').trim().toUpperCase();
    return /(^|[^0-9])11(TH)?([^0-9]|$)/.test(normalized)
        || /(^|[^A-Z])XI([^A-Z]|$)/.test(normalized);
};

const formatFilePart = (value) => String(value || 'all')
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '');

const RankReport11ds = () => {
    const { enqueueSnackbar } = useSnackbar();

    const [academicYears, setAcademicYears] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [sections, setSections] = useState([]);
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchMetadata = async () => {
            const activeColid = getActiveColid();
            if (!activeColid) {
                enqueueSnackbar('College id not found. Please login again.', { variant: 'warning' });
                return;
            }

            try {
                const res = await ep1.get('/api/v2/getdistinctsemestersandyears9ds', {
                    params: { colid: activeColid }
                });

                if (res.data?.success) {
                    const rawYears = res.data.academicyears || res.data.admissionyears || [];
                    const yearOptions = rawYears.filter(isRealAcademicYear);
                    const semesterOptions = res.data.semesters || [];
                    const class11Options = semesterOptions.filter(isClass11Semester);
                    const finalSemesters = class11Options.length > 0 ? class11Options : ['11'];
                    const finalYears = yearOptions.length > 0 ? yearOptions : rawYears.filter(Boolean);

                    setAcademicYears(finalYears);
                    setSemesters(finalSemesters);
                    setSelectedYear(prev => prev || finalYears[0] || '');
                    setSelectedSemester(prev => finalSemesters.includes(prev) ? prev : finalSemesters[0] || '11');
                }
            } catch (error) {
                console.error('Error fetching Class 11 rank metadata:', error);
                enqueueSnackbar('Failed to load filter options', { variant: 'error' });
            }
        };

        fetchMetadata();
    }, [enqueueSnackbar]);

    useEffect(() => {
        const fetchSections = async () => {
            const activeColid = getActiveColid();
            if (!activeColid || !selectedSemester) return;

            try {
                const res = await ep1.get('/api/v2/getdistinctsectionsbyclass9ds', {
                    params: { colid: activeColid, semester: selectedSemester }
                });

                if (res.data?.success) {
                    const sectionOptions = res.data.sections || [];
                    setSections(sectionOptions);
                    setSelectedSection(prev => sectionOptions.includes(prev) ? prev : '');
                }
            } catch (error) {
                console.error('Error fetching Class 11 sections:', error);
                enqueueSnackbar('Failed to load section options', { variant: 'error' });
            }
        };

        fetchSections();
    }, [selectedSemester, enqueueSnackbar]);

    const handleGenerateReport = async () => {
        const activeColid = getActiveColid();
        if (!activeColid) {
            enqueueSnackbar('College id not found. Please login again.', { variant: 'warning' });
            return;
        }

        if (!selectedYear || !selectedSemester) {
            enqueueSnackbar('Please select Academic Year and Class', { variant: 'warning' });
            return;
        }

        setLoading(true);
        try {
            const params = {
                colid: activeColid,
                academicyear: selectedYear,
                semester: selectedSemester
            };
            if (selectedSection) params.section = selectedSection;

            const res = await ep1.get('/api/v2/getrankreportds', { params });
            if (res.data?.success) {
                setReportData(res.data.data || []);
                if ((res.data.data || []).length === 0) {
                    enqueueSnackbar('No records found for the selected criteria.', { variant: 'info' });
                }
            } else {
                enqueueSnackbar(res.data?.message || 'Failed to fetch Class 11 rank report.', { variant: 'error' });
            }
        } catch (error) {
            console.error('Error generating Class 11 rank report:', error);
            enqueueSnackbar('Error generating Class 11 rank report', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadExcel = () => {
        if (reportData.length === 0) return;

        const sectionLabel = selectedSection || 'All Sections';
        const rows = reportData.map(row => ({
            Rank: row.rank,
            RollNo: row.rollno || '-',
            AdmissionNo: row.admissionno || row.regno,
            StudentName: row.name,
            Section: row.section || '-',
            TotalMarks: row.total,
            Percentage: row.percentage,
            RankStatus: row.hasFail ? 'Not eligible' : 'Ranked'
        }));

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Class 11 Rank');
        XLSX.writeFile(
            wb,
            `Class_11_Rank_Report_${formatFilePart(selectedSemester)}_${formatFilePart(sectionLabel)}_${formatFilePart(selectedYear)}.xlsx`
        );
    };

    const handleDownloadPDF = () => {
        if (reportData.length === 0) return;

        const sectionLabel = selectedSection || 'All Sections';
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Class 11 Rank Report', 14, 22);
        doc.setFontSize(11);
        doc.text(`Academic Year: ${selectedYear} | Class: ${selectedSemester} | Section: ${sectionLabel}`, 14, 30);

        doc.autoTable({
            head: [['Rank', 'Roll No', 'Admission No', 'Name', 'Section', 'Total Marks', 'Percentage', 'Status']],
            body: reportData.map(row => [
                row.rank,
                row.rollno || '-',
                row.admissionno || row.regno,
                row.name,
                row.section || '-',
                row.total,
                row.percentage,
                row.hasFail ? 'Not eligible' : 'Ranked'
            ]),
            startY: 36
        });

        doc.save(`Class_11_Rank_Report_${formatFilePart(selectedSemester)}_${formatFilePart(sectionLabel)}_${formatFilePart(selectedYear)}.pdf`);
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Class 11 Rank Report
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={3}>
                        <TextField
                            select
                            fullWidth
                            label="Academic Year"
                            value={selectedYear}
                            onChange={(event) => setSelectedYear(event.target.value)}
                        >
                            {academicYears.map(year => (
                                <MenuItem key={year} value={year}>{year}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            select
                            fullWidth
                            label="Class"
                            value={selectedSemester}
                            onChange={(event) => setSelectedSemester(event.target.value)}
                        >
                            {semesters.map(sem => (
                                <MenuItem key={sem} value={sem}>{sem}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField
                            select
                            fullWidth
                            label="Section (Optional)"
                            value={selectedSection}
                            onChange={(event) => setSelectedSection(event.target.value)}
                        >
                            <MenuItem value="">All Sections</MenuItem>
                            {sections.map(sec => (
                                <MenuItem key={sec} value={sec}>{sec}</MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={handleGenerateReport}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Generate Report'}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {reportData.length > 0 && (
                <Paper sx={{ p: 3 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} gap={2} flexWrap="wrap">
                        <Typography variant="h6">Class 11 Rank Results</Typography>
                        <Box display="flex" gap={1}>
                            <Button variant="outlined" onClick={handleDownloadExcel}>
                                Download Excel
                            </Button>
                            <Button variant="outlined" color="secondary" onClick={handleDownloadPDF}>
                                Download PDF
                            </Button>
                        </Box>
                    </Box>

                    <TableContainer>
                        <Table size="small">
                            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                                <TableRow>
                                    <TableCell><strong>Rank</strong></TableCell>
                                    <TableCell><strong>Roll No</strong></TableCell>
                                    <TableCell><strong>Admission No</strong></TableCell>
                                    <TableCell><strong>Name</strong></TableCell>
                                    <TableCell><strong>Section</strong></TableCell>
                                    <TableCell><strong>Total Marks</strong></TableCell>
                                    <TableCell><strong>Percentage</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {reportData.map((row, index) => (
                                    <TableRow key={`${row.regno || row.admissionno}-${index}`} hover>
                                        <TableCell>{row.rank}</TableCell>
                                        <TableCell>{row.rollno || '-'}</TableCell>
                                        <TableCell>{row.admissionno || row.regno}</TableCell>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.section || '-'}</TableCell>
                                        <TableCell>{row.total}</TableCell>
                                        <TableCell>{row.percentage}</TableCell>
                                        <TableCell>{row.hasFail ? 'Not eligible' : 'Ranked'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}
        </Container>
    );
};

export default RankReport11ds;
