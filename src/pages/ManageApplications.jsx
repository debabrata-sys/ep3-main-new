import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container,
    Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem,
    Paper, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
    TablePagination, TableRow, TextField, Tooltip, Typography
} from "@mui/material";
import {
    Visibility as ViewIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    PauseCircle as HoldIcon,
    Refresh as RefreshIcon,
    PictureAsPdf as PdfIcon
} from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import ep1 from "../api/ep1";
import global1 from "./global1";
import generateAdmissionLetterPDF from "../utils/generateadmissionletter";

const currentYear = new Date().getFullYear().toString();

const ManageApplications = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState("");
    const [levelFilter, setLevelFilter] = useState("");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const [approveDialog, setApproveDialog] = useState({ open: false, app: null, submitting: false });
    const [approveForm, setApproveForm] = useState({
        fullName: "",
        email: "",
        mobileNo: "",
        dob: "",
        gender: "",
        category: "",
        aadharNumber: "",
        whatsAppNumber: "",
        fatherName: "",
        fatherMobile: "",
        fatherEmail: "",
        motherName: "",
        motherMobile: "",
        motherEmail: "",
        guardianName: "",
        guardianMobile: "",
        guardianEmail: "",
        address: "",
        city: "",
        district: "",
        state: "",
        pincode: "",
        regno: "",
        programcode: "",
        academicyear: currentYear,
        semester: "1",
        feecategory: "",
        feeType: "fees",
        concession: 0,
    });
    const [feeRows, setFeeRows] = useState([]);
    const [feeOptionRows, setFeeOptionRows] = useState([]);
    const [fetchingFees, setFetchingFees] = useState(false);
    const [programs, setPrograms] = useState([]);
    const [institutionDetails, setInstitutionDetails] = useState({});

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await ep1.get("/api/v2/admission/applications", {
                params: {
                    colid: global1.colid,
                    status: statusFilter || undefined,
                    programLevel: levelFilter || undefined
                }
            });
            setApplications(res.data.data || []);
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || "Unable to fetch applications", severity: "error" });
        } finally {
            setLoading(false);
        }
    }, [statusFilter, levelFilter]);

    const fetchPrograms = async () => {
        try {
            const res = await ep1.get("/api/v2/getallprogramsds", {
                params: { colid: global1.colid, is_active: "Yes" }
            });
            setPrograms(res.data.data || []);
        } catch (err) {
            setPrograms([]);
        }
    };

    const fetchInstitutionDetails = async () => {
        try {
            const res = await ep1.get("/api/v2/checkinstitutionsds", {
                params: { colid: global1.colid }
            });
            setInstitutionDetails(res.data.data?.institutions?.[0] || {});
        } catch (err) {
            setInstitutionDetails({});
        }
    };

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    useEffect(() => {
        fetchPrograms();
        fetchInstitutionDetails();
    }, []);

    const stats = useMemo(() => ({
        total: applications.length,
        submitted: applications.filter((a) => ["Submitted", "Pending", "Hold"].includes(a.status)).length,
        approved: applications.filter((a) => a.status === "Approved").length,
    }), [applications]);

    const feeOptions = useMemo(() => {
        const unique = (field, rows = feeOptionRows) => [...new Set(rows.map((row) => row[field]).filter(Boolean))].sort();
        const byProgram = approveForm.programcode
            ? feeOptionRows.filter((row) => row.programcode === approveForm.programcode)
            : feeOptionRows;
        const byYear = approveForm.academicyear
            ? byProgram.filter((row) => row.academicyear === approveForm.academicyear)
            : byProgram;
        const bySemester = approveForm.semester
            ? byYear.filter((row) => String(row.semester) === String(approveForm.semester))
            : byYear;

        return {
            programcodes: unique("programcode"),
            academicyears: unique("academicyear", byProgram),
            semesters: unique("semester", byYear),
            feecategories: unique("feecategory", bySemester),
        };
    }, [approveForm.academicyear, approveForm.programcode, approveForm.semester, feeOptionRows]);

    const getStatusColor = (status) => {
        if (status === "Approved") return "success";
        if (status === "Rejected") return "error";
        if (status === "Hold") return "warning";
        if (status === "Submitted") return "info";
        return "default";
    };

    const resolveProgramCode = useCallback((app) => {
        const programId = Array.isArray(app.programId) ? app.programId[0] : app.programId;
        if (programId?.course_code) return programId.course_code;

        const programIdValue = typeof programId === "string" ? programId : programId?._id;
        const programNames = Array.isArray(app.program) ? app.program : [app.program];
        const matched = programs.find((program) =>
            String(program._id) === String(programIdValue) ||
            programNames.some((name) => String(name || "").trim().toLowerCase() === String(program.course_name || "").trim().toLowerCase())
        );
        return matched?.course_code || "";
    }, [programs]);

    const generateRegno = () => {
        const code = (approveForm.programcode || "STU").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8) || "STU";
        const year = String(approveForm.academicyear || currentYear).split("-")[0].slice(-2);
        const suffix = Math.floor(1000 + Math.random() * 9000);
        setApproveForm((prev) => ({ ...prev, regno: `${code}${year}${suffix}` }));
    };

    const fetchFeeOptions = useCallback(async (feeType, preferred = {}) => {
        setFetchingFees(true);
        try {
            const res = await ep1.post("/api/v2/admission/fees", {
                colid: global1.colid,
                feeType,
            });
            const rows = res.data.data || [];
            setFeeOptionRows(rows);

            const has = (field, value) => rows.some((row) => String(row[field]) === String(value));
            setApproveForm((prev) => ({
                ...prev,
                programcode: has("programcode", preferred.programcode || prev.programcode) ? (preferred.programcode || prev.programcode) : "",
                academicyear: has("academicyear", preferred.academicyear || prev.academicyear) ? (preferred.academicyear || prev.academicyear) : "",
                semester: has("semester", preferred.semester || prev.semester) ? (preferred.semester || prev.semester) : "",
                feecategory: has("feecategory", preferred.feecategory || prev.feecategory) ? (preferred.feecategory || prev.feecategory) : "",
            }));
        } catch (err) {
            setFeeOptionRows([]);
            setSnackbar({ open: true, message: err.response?.data?.message || "Unable to load fee filter options", severity: "error" });
        } finally {
            setFetchingFees(false);
        }
    }, []);

    const openApprove = useCallback((app) => {
        const programcode = resolveProgramCode(app);
        setFeeRows([]);
        setFeeOptionRows([]);
        const nextForm = {
            fullName: app.fullName || "",
            email: app.email || "",
            mobileNo: app.mobileNo || "",
            dob: app.dob ? String(app.dob).slice(0, 10) : "",
            gender: app.gender || "",
            category: app.category || "",
            aadharNumber: app.aadharNumber || "",
            whatsAppNumber: app.whatsAppNumber || "",
            fatherName: app.fatherName || "",
            fatherMobile: app.fatherMobile || "",
            fatherEmail: app.fatherEmail || "",
            motherName: app.motherName || "",
            motherMobile: app.motherMobile || "",
            motherEmail: app.motherEmail || "",
            guardianName: app.guardianName || "",
            guardianMobile: app.guardianMobile || "",
            guardianEmail: app.guardianEmail || "",
            address: app.permanentAddress?.addressLine1 || app.correspondenceAddress?.addressLine1 || "",
            city: app.permanentAddress?.city || app.correspondenceAddress?.city || "",
            district: app.permanentAddress?.district || app.correspondenceAddress?.district || "",
            state: app.permanentAddress?.state || app.correspondenceAddress?.state || "",
            pincode: app.permanentAddress?.pincode || app.correspondenceAddress?.pincode || "",
            regno: app.regno || "",
            programcode,
            academicyear: app.academicYear || currentYear,
            semester: "1",
            feecategory: app.category || "",
            feeType: "fees",
            concession: 0,
        };
        setApproveForm({
            ...nextForm,
        });
        setApproveDialog({ open: true, app, submitting: false });
        fetchFeeOptions(nextForm.feeType, nextForm);
    }, [fetchFeeOptions, resolveProgramCode]);

    useEffect(() => {
        const confirmId = searchParams.get("confirm");
        if (!confirmId || approveDialog.open || applications.length === 0) return;
        const app = applications.find((item) => item._id === confirmId);
        if (app) {
            openApprove(app);
            setSearchParams({});
        }
    }, [applications, approveDialog.open, openApprove, searchParams, setSearchParams]);

    const fetchFees = async () => {
        setFetchingFees(true);
        try {
            const res = await ep1.post("/api/v2/admission/fees", {
                colid: global1.colid,
                ...approveForm,
            });
            setFeeRows(res.data.data || []);
            if (!res.data.data?.length) {
                setSnackbar({ open: true, message: "No fee rows found for this selection", severity: "info" });
            }
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || "Unable to fetch fees", severity: "error" });
        } finally {
            setFetchingFees(false);
        }
    };

    const confirmApprove = async (generatePdf = false) => {
        if (!approveForm.feeType || !approveForm.programcode || !approveForm.academicyear || !approveForm.semester) {
            setSnackbar({ open: true, message: "Fee type, program, year and semester are required", severity: "warning" });
            return;
        }
        if (!feeRows.length && !window.confirm("No fee rows are selected. Continue approval?")) return;

        setApproveDialog((prev) => ({ ...prev, submitting: true }));
        try {
            const res = await ep1.post(`/api/v2/admission/approve/${approveDialog.app._id}`, approveForm);
            const user = res.data.data?.user;
            if (generatePdf && user) {
                await generateAdmissionLetterPDF({
                    ...approveDialog.app,
                    ...user,
                    name: user.name || approveForm.fullName || approveDialog.app.fullName,
                    email: user.email || approveForm.email,
                    userId: user.email || approveForm.email,
                    phone: user.phone || approveForm.mobileNo,
                    address: user.address || approveForm.address || approveDialog.app.permanentAddress?.addressLine1 || approveDialog.app.correspondenceAddress?.addressLine1 || "",
                    programcode: approveForm.programcode,
                    department: approveDialog.app.school,
                    admissionyear: approveForm.academicyear || approveDialog.app.academicYear,
                    semester: approveForm.semester,
                    feeType: approveForm.feeType === "fees" ? "Fees" : "Provisional Fee",
                    feeItems: feeRows,
                    institution: institutionDetails,
                    colid: global1.colid,
                });
            }
            setSnackbar({ open: true, message: "Admission confirmed successfully", severity: "success" });
            setApproveDialog({ open: false, app: null, submitting: false });
            fetchApplications();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || "Approval failed", severity: "error" });
            setApproveDialog((prev) => ({ ...prev, submitting: false }));
        }
    };

    const updateStatus = async (id, action) => {
        if (!window.confirm(`Are you sure you want to ${action} this application?`)) return;
        try {
            await ep1.post(`/api/v2/admission/status/${id}`, { status: action === "reject" ? "Rejected" : "Hold" });
            fetchApplications();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || `Failed to ${action} application`, severity: "error" });
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f6f8fb", py: 4 }}>
            <Container maxWidth="xl">
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={800} color="#0f172a">Manage Admission Applications</Typography>
                        <Typography color="text.secondary">Review applications, confirm admission, assign fees, and generate letters.</Typography>
                    </Box>
                    <Button startIcon={<RefreshIcon />} variant="outlined" onClick={fetchApplications} disabled={loading}>Refresh</Button>
                </Stack>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[["Total Applications", stats.total], ["Ready for Review", stats.submitted], ["Approved", stats.approved]].map(([label, value]) => (
                        <Grid item xs={12} md={4} key={label}>
                            <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2 }}>
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{label}</Typography>
                                    <Typography variant="h4" fontWeight={800}>{value}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Paper elevation={0} sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap", border: "1px solid #e2e8f0", borderRadius: 2 }}>
                    <TextField select label="Status" size="small" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 200 }}>
                        <MenuItem value="">All Statuses</MenuItem>
                        {["Draft", "Submitted", "Pending", "Approved", "Rejected", "Hold"].map((status) => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                    </TextField>
                    <TextField select label="Level" size="small" value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} sx={{ minWidth: 200 }}>
                        <MenuItem value="">All Levels</MenuItem>
                        {["UG", "PG", "PhD", "Diploma"].map((level) => <MenuItem key={level} value={level}>{level}</MenuItem>)}
                    </TextField>
                </Paper>

                <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2 }}>
                    <Table>
                        <TableHead sx={{ bgcolor: "#f8fafc" }}>
                            <TableRow>
                                <TableCell><strong>Student</strong></TableCell>
                                <TableCell><strong>Program</strong></TableCell>
                                <TableCell><strong>Applied On</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell><strong>Reg No</strong></TableCell>
                                <TableCell align="right"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 5 }}><CircularProgress /></TableCell></TableRow>
                            ) : applications.length === 0 ? (
                                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 5 }}>No applications found.</TableCell></TableRow>
                            ) : applications.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((app) => (
                                <TableRow key={app._id} hover>
                                    <TableCell>
                                        <Typography fontWeight={700}>{app.fullName}</Typography>
                                        <Typography variant="caption" color="text.secondary">{app.email} | {app.mobileNo}</Typography>
                                    </TableCell>
                                    <TableCell>{Array.isArray(app.program) ? app.program.join(", ") : app.program}<br /><Typography variant="caption">{app.programLevel}</Typography></TableCell>
                                    <TableCell>{new Date(app.applicationDate).toLocaleDateString()}</TableCell>
                                    <TableCell><Chip label={app.status} size="small" color={getStatusColor(app.status)} /></TableCell>
                                    <TableCell>
                                        {app.regno ? (
                                            <Button size="small" onClick={() => navigate(`/admission/student-profile?regno=${encodeURIComponent(app.regno)}`)}>
                                                {app.regno}
                                            </Button>
                                        ) : "-"}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="View Full Details"><IconButton onClick={() => navigate(`/admission/details/${app._id}`)}><ViewIcon /></IconButton></Tooltip>
                                        {["Draft", "Submitted", "Pending", "Hold"].includes(app.status) && (
                                            <>
                                                <Tooltip title="Confirm Admission"><IconButton color="success" onClick={() => openApprove(app)}><ApproveIcon /></IconButton></Tooltip>
                                                <Tooltip title="Hold"><IconButton color="warning" onClick={() => updateStatus(app._id, "hold")}><HoldIcon /></IconButton></Tooltip>
                                                <Tooltip title="Reject"><IconButton color="error" onClick={() => updateStatus(app._id, "reject")}><RejectIcon /></IconButton></Tooltip>
                                            </>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={applications.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(e, newPage) => setPage(newPage)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
                </TableContainer>
            </Container>

            <Dialog open={approveDialog.open} onClose={() => setApproveDialog({ open: false, app: null, submitting: false })} maxWidth="md" fullWidth>
                <DialogTitle>Confirm Admission</DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle1" fontWeight={800} sx={{ mt: 1, mb: 1 }}>Student Details</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <TextField label="Full Name" required fullWidth value={approveForm.fullName} onChange={(e) => setApproveForm({ ...approveForm, fullName: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField label="Email / User ID" required fullWidth value={approveForm.email} onChange={(e) => setApproveForm({ ...approveForm, email: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Mobile No" required fullWidth value={approveForm.mobileNo} onChange={(e) => setApproveForm({ ...approveForm, mobileNo: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} fullWidth value={approveForm.dob} onChange={(e) => setApproveForm({ ...approveForm, dob: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Gender" fullWidth value={approveForm.gender} onChange={(e) => setApproveForm({ ...approveForm, gender: e.target.value })}>
                                <MenuItem value="">Not Set</MenuItem>
                                {["Male", "Female", "Other"].map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Category" fullWidth value={approveForm.category} onChange={(e) => setApproveForm({ ...approveForm, category: e.target.value, feecategory: e.target.value || approveForm.feecategory })}>
                                <MenuItem value="">Not Set</MenuItem>
                                {["GENERAL", "EWS", "OBC", "SBC", "SC", "ST", "SEBC"].map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Aadhaar No" fullWidth value={approveForm.aadharNumber} onChange={(e) => setApproveForm({ ...approveForm, aadharNumber: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="WhatsApp No" fullWidth value={approveForm.whatsAppNumber} onChange={(e) => setApproveForm({ ...approveForm, whatsAppNumber: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Father Name" fullWidth value={approveForm.fatherName} onChange={(e) => setApproveForm({ ...approveForm, fatherName: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Father Mobile" fullWidth value={approveForm.fatherMobile} onChange={(e) => setApproveForm({ ...approveForm, fatherMobile: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Father Email" fullWidth value={approveForm.fatherEmail} onChange={(e) => setApproveForm({ ...approveForm, fatherEmail: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Mother Name" fullWidth value={approveForm.motherName} onChange={(e) => setApproveForm({ ...approveForm, motherName: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Mother Mobile" fullWidth value={approveForm.motherMobile} onChange={(e) => setApproveForm({ ...approveForm, motherMobile: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Mother Email" fullWidth value={approveForm.motherEmail} onChange={(e) => setApproveForm({ ...approveForm, motherEmail: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Guardian Name" fullWidth value={approveForm.guardianName} onChange={(e) => setApproveForm({ ...approveForm, guardianName: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Guardian Mobile" fullWidth value={approveForm.guardianMobile} onChange={(e) => setApproveForm({ ...approveForm, guardianMobile: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField label="Guardian Email" fullWidth value={approveForm.guardianEmail} onChange={(e) => setApproveForm({ ...approveForm, guardianEmail: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <TextField label="Address" fullWidth value={approveForm.address} onChange={(e) => setApproveForm({ ...approveForm, address: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField label="City" fullWidth value={approveForm.city} onChange={(e) => setApproveForm({ ...approveForm, city: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField label="District" fullWidth value={approveForm.district} onChange={(e) => setApproveForm({ ...approveForm, district: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField label="State" fullWidth value={approveForm.state} onChange={(e) => setApproveForm({ ...approveForm, state: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField label="Pincode" fullWidth value={approveForm.pincode} onChange={(e) => setApproveForm({ ...approveForm, pincode: e.target.value })} />
                        </Grid>
                    </Grid>

                    <Typography variant="subtitle1" fontWeight={800} sx={{ mt: 3, mb: 1 }}>Admission & Fee Details</Typography>
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                select
                                label="Fee Type"
                                fullWidth
                                value={approveForm.feeType}
                                onChange={(e) => {
                                    const nextFeeType = e.target.value;
                                    setApproveForm((prev) => ({ ...prev, feeType: nextFeeType, programcode: "", academicyear: "", semester: "", feecategory: "" }));
                                    setFeeRows([]);
                                    fetchFeeOptions(nextFeeType);
                                }}
                            >
                                <MenuItem value="provisional">Provisional Fee</MenuItem>
                                <MenuItem value="fees">Fees</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack spacing={1}>
                                <TextField
                                    label="Registration No"
                                    helperText="Generate or enter manually"
                                    fullWidth
                                    value={approveForm.regno}
                                    onChange={(e) => setApproveForm({ ...approveForm, regno: e.target.value })}
                                />
                                <Button variant="outlined" size="small" onClick={generateRegno}>
                                    Generate Reg No
                                </Button>
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Program Code" required fullWidth value={approveForm.programcode} onChange={(e) => setApproveForm({ ...approveForm, programcode: e.target.value, academicyear: "", semester: "", feecategory: "" })}>
                                {feeOptions.programcodes.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Academic Year" required fullWidth value={approveForm.academicyear} onChange={(e) => setApproveForm({ ...approveForm, academicyear: e.target.value, semester: "", feecategory: "" })}>
                                {feeOptions.academicyears.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Semester" required fullWidth value={approveForm.semester} onChange={(e) => setApproveForm({ ...approveForm, semester: e.target.value, feecategory: "" })}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((option) => <MenuItem key={option} value={String(option)}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select label="Fee Category" fullWidth value={approveForm.feecategory} onChange={(e) => setApproveForm({ ...approveForm, feecategory: e.target.value })}>
                                <MenuItem value="">All Categories</MenuItem>
                                {feeOptions.feecategories.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={4}><TextField type="number" label="Concession" fullWidth value={approveForm.concession} onChange={(e) => setApproveForm({ ...approveForm, concession: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><Button fullWidth variant="outlined" onClick={fetchFees} disabled={fetchingFees} sx={{ height: "56px" }}>{fetchingFees ? "Loading..." : "Load Fee Rows"}</Button></Grid>
                    </Grid>
                    <Paper variant="outlined" sx={{ mt: 3, p: 2, bgcolor: "#f8fafc" }}>
                        <Typography fontWeight={700} sx={{ mb: 1 }}>Selected Fee Rows</Typography>
                        {feeRows.length ? feeRows.map((fee) => (
                            <Stack key={fee._id} direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                                <Typography variant="body2">{fee.feeeitem} <Typography component="span" variant="caption" color="text.secondary">({fee.feegroup})</Typography></Typography>
                                <Typography variant="body2" fontWeight={700}>Rs. {Number(fee.amount || 0).toLocaleString("en-IN")}</Typography>
                            </Stack>
                        )) : <Typography color="text.secondary" variant="body2">Load fee rows before confirming admission.</Typography>}
                    </Paper>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setApproveDialog({ open: false, app: null, submitting: false })}>Cancel</Button>
                    <Button onClick={() => confirmApprove(false)} disabled={approveDialog.submitting} variant="contained" color="success">Confirm</Button>
                    <Button onClick={() => confirmApprove(true)} disabled={approveDialog.submitting} variant="contained" startIcon={<PdfIcon />}>Confirm & PDF</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default ManageApplications;
