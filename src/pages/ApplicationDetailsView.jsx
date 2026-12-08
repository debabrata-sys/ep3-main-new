import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Container, Box, Typography, Paper, Grid, Button,
    Chip, IconButton, CircularProgress, Alert, Snackbar, Stack,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem
} from "@mui/material";
import {
    ArrowBack as BackIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    FileDownload as DownloadIcon,
    PictureAsPdf as PdfIcon
} from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";
import ep1 from "../api/ep1";
import global1 from "./global1";
import generateAdmissionLetterPDF from "../utils/generateadmissionletter";

const currentYear = new Date().getFullYear().toString();

const formatValue = (value) => {
    if (Array.isArray(value)) return value.filter(Boolean).join(", ") || "-";
    if (value === undefined || value === null || value === "") return "-";
    return String(value);
};

const getStatusColor = (status) => {
    if (status === "Approved") return "success";
    if (status === "Rejected") return "error";
    if (status === "Hold") return "warning";
    if (status === "Submitted") return "info";
    return "default";
};

const SectionCard = ({ title, subtitle, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 2,
            border: "1px solid #e2e8f0",
            bgcolor: "#fff",
        }}
    >
        <Box sx={{ mb: 2 }}>
            <Typography variant="h6" fontWeight={800} color="#0f172a">{title}</Typography>
            {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
        </Box>
        {children}
    </Paper>
);

const InfoGrid = ({ items }) => (
    <Grid container spacing={1.5}>
        {items.map(({ label, value }) => (
            <Grid item xs={12} sm={6} md={4} key={label}>
                <Box
                    sx={{
                        p: 1.5,
                        minHeight: 74,
                        borderRadius: 1.5,
                        bgcolor: "#f8fafc",
                        border: "1px solid #eef2f7",
                    }}
                >
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        {label}
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="#0f172a" sx={{ wordBreak: "break-word" }}>
                        {formatValue(value)}
                    </Typography>
                </Box>
            </Grid>
        ))}
    </Grid>
);

const buildStudentForm = (app = {}) => ({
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
});

const ApplicationDetailsView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const [studentForm, setStudentForm] = useState(buildStudentForm());
    const [programs, setPrograms] = useState([]);
    const [institutionDetails, setInstitutionDetails] = useState({});
    const [approveDialog, setApproveDialog] = useState({ open: false, submitting: false });
    const [approveForm, setApproveForm] = useState({
        ...buildStudentForm(),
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

    const fetchDetails = useCallback(async () => {
        setLoading(true);
        try {
            const res = await ep1.get(`/api/v2/admission/application/${id}`);
            const app = res.data.data;
            setApplication(app);
            setStudentForm(buildStudentForm(app));
        } catch (err) {
            setSnackbar({ open: true, message: "Failed to load application details", severity: "error" });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDetails();
    }, [fetchDetails]);

    useEffect(() => {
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

        fetchPrograms();
        fetchInstitutionDetails();
    }, []);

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

    const resolveProgramCode = useCallback((app) => {
        const programId = Array.isArray(app?.programId) ? app.programId[0] : app?.programId;
        if (programId?.course_code) return programId.course_code;

        const programIdValue = typeof programId === "string" ? programId : programId?._id;
        const programNames = Array.isArray(app?.program) ? app.program : [app?.program];
        const matched = programs.find((program) =>
            String(program._id) === String(programIdValue) ||
            programNames.some((name) => String(name || "").trim().toLowerCase() === String(program.course_name || "").trim().toLowerCase())
        );
        return matched?.course_code || "";
    }, [programs]);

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

    const openApproveDialog = () => {
        const programcode = resolveProgramCode(application);
        const nextForm = {
            ...studentForm,
            regno: application.regno || "",
            programcode,
            academicyear: application.academicYear || currentYear,
            semester: "1",
            feecategory: application.category || "",
            feeType: "fees",
            concession: 0,
        };
        setFeeRows([]);
        setFeeOptionRows([]);
        setApproveForm(nextForm);
        setApproveDialog({ open: true, submitting: false });
        fetchFeeOptions(nextForm.feeType, nextForm);
    };

    const generateRegno = () => {
        const code = (approveForm.programcode || "STU").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8) || "STU";
        const year = String(approveForm.academicyear || currentYear).split("-")[0].slice(-2);
        const suffix = Math.floor(1000 + Math.random() * 9000);
        setApproveForm((prev) => ({ ...prev, regno: `${code}${year}${suffix}` }));
    };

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
            const res = await ep1.post(`/api/v2/admission/approve/${id}`, approveForm);
            const user = res.data.data?.user;
            if (generatePdf && user) {
                await generateAdmissionLetterPDF({
                    ...application,
                    ...user,
                    name: user.name || approveForm.fullName || application.fullName,
                    email: user.email || approveForm.email,
                    userId: user.email || approveForm.email,
                    phone: user.phone || approveForm.mobileNo,
                    address: user.address || approveForm.address || application.permanentAddress?.addressLine1 || application.correspondenceAddress?.addressLine1 || "",
                    programcode: approveForm.programcode || resolveProgramCode(application) || formatValue(application.program),
                    department: application.school,
                    admissionyear: approveForm.academicyear || application.academicYear,
                    semester: approveForm.semester,
                    feeType: approveForm.feeType === "fees" ? "Fees" : "Provisional Fee",
                    feeItems: feeRows,
                    institution: institutionDetails,
                    colid: global1.colid,
                });
            }
            setSnackbar({ open: true, message: "Admission confirmed successfully", severity: "success" });
            setApproveDialog({ open: false, submitting: false });
            fetchDetails();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || "Approval failed", severity: "error" });
            setApproveDialog((prev) => ({ ...prev, submitting: false }));
        }
    };

    const getLetterFeeRows = async () => {
        if (feeRows.length) return feeRows;

        if (application?.regno || application?.email) {
            try {
                const profileRes = await ep1.get("/api/v2/admission/student-profile", {
                    params: {
                        colid: global1.colid,
                        regno: application.regno || undefined,
                        email: application.email || undefined,
                    }
                });
                const ledgerRows = profileRes.data.data?.ledger || [];
                if (ledgerRows.length) return ledgerRows;
            } catch (err) {
                // Fall back to configured fee rows below.
            }
        }

        const programcode = approveForm.programcode || resolveProgramCode(application);
        const academicyear = approveForm.academicyear || application.academicYear || currentYear;
        const semester = approveForm.semester || "1";
        const feeType = approveForm.feeType || "fees";
        if (!programcode) return [];

        const feeRes = await ep1.post("/api/v2/admission/fees", {
            colid: global1.colid,
            feeType,
            programcode,
            academicyear,
            semester,
            feecategory: approveForm.feecategory || application.category || "",
        });
        return feeRes.data.data || [];
    };

    const generateApplicationLetter = async () => {
        setSubmitting(true);
        try {
            const letterFees = await getLetterFeeRows();
            await generateAdmissionLetterPDF({
                ...application,
                name: studentForm.fullName || application.fullName,
                email: studentForm.email || application.email,
                phone: studentForm.mobileNo || application.mobileNo,
                address: studentForm.address || application.permanentAddress?.addressLine1 || application.correspondenceAddress?.addressLine1 || "",
                programcode: approveForm.programcode || resolveProgramCode(application) || formatValue(application.program),
                department: application.school,
                admissionyear: approveForm.academicyear || application.academicYear,
                semester: approveForm.semester || "1",
                feeType: approveForm.feeType === "provisional" ? "Provisional Fee" : "Fees",
                feeItems: letterFees,
                institution: institutionDetails,
                colid: global1.colid,
            });
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || "Unable to generate provisional letter", severity: "error" });
        } finally {
            setSubmitting(false);
        }
    };

    const handleAction = async (action) => {
        if (!window.confirm(`Are you sure you want to ${action} this application?`)) return;
        setSubmitting(true);
        try {
            await ep1.post(`/api/v2/admission/status/${id}`, { status: action === "reject" ? "Rejected" : "Hold" });
            setSnackbar({ open: true, message: `Application ${action === "reject" ? "rejected" : "put on hold"} successfully`, severity: "success" });
            fetchDetails();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || `Failed to ${action} application`, severity: "error" });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", bgcolor: "#f6f8fb" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!application) {
        return (
            <Box sx={{ py: 12, bgcolor: "#f6f8fb", minHeight: "100vh" }}>
                <Typography align="center">Application not found.</Typography>
            </Box>
        );
    }

    const documents = Object.entries(application.documents || {}).filter(([, value]) => value);
    const canDecision = ["Submitted", "Hold", "Pending", "Draft"].includes(application.status);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f6f8fb", pt: { xs: 11, md: 12 }, pb: 4 }}>
            <Container maxWidth="xl">
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 2.5, md: 3 },
                        mb: 3,
                        borderRadius: 2,
                        border: "1px solid #dbeafe",
                        background: "linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)",
                    }}
                >
                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <IconButton onClick={() => navigate(-1)} sx={{ border: "1px solid #bfdbfe", bgcolor: "#fff" }}>
                                <BackIcon />
                            </IconButton>
                            <Box>
                                <Typography variant="h4" fontWeight={900} color="#0f172a">Application Details</Typography>
                                <Typography color="text.secondary">
                                    {application.fullName} | {application.email}
                                </Typography>
                            </Box>
                        </Stack>
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                            <Chip label={application.status || "Draft"} color={getStatusColor(application.status)} sx={{ fontWeight: 700 }} />
                            <Chip label={`Application No: ${application.admissionNo || "-"}`} variant="outlined" />
                            {application.regno && <Chip label={`Reg No: ${application.regno}`} variant="outlined" color="primary" />}
                        </Stack>
                    </Stack>
                </Paper>

                <Grid container spacing={3}>
                    <Grid item xs={12} lg={8}>
                        <Stack spacing={3}>
                            <SectionCard title="Basic Information" subtitle="Core admission and contact details">
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={6}>
                                        <TextField label="Full Name" required fullWidth value={studentForm.fullName} onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <TextField label="Email / User ID" required fullWidth value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="Mobile No" required fullWidth value={studentForm.mobileNo} onChange={(e) => setStudentForm({ ...studentForm, mobileNo: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} fullWidth value={studentForm.dob} onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField select label="Gender" fullWidth value={studentForm.gender} onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })}>
                                            <MenuItem value="">Not Set</MenuItem>
                                            {["Male", "Female", "Other"].map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                                        </TextField>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField select label="Category" fullWidth value={studentForm.category} onChange={(e) => setStudentForm({ ...studentForm, category: e.target.value })}>
                                            <MenuItem value="">Not Set</MenuItem>
                                            {["GENERAL", "EWS", "OBC", "SBC", "SC", "ST", "SEBC"].map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
                                        </TextField>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="Aadhaar No" fullWidth value={studentForm.aadharNumber} onChange={(e) => setStudentForm({ ...studentForm, aadharNumber: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="WhatsApp No" fullWidth value={studentForm.whatsAppNumber} onChange={(e) => setStudentForm({ ...studentForm, whatsAppNumber: e.target.value })} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="Program" fullWidth value={formatValue(application.program)} InputProps={{ readOnly: true }} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="School" fullWidth value={formatValue(application.school)} InputProps={{ readOnly: true }} />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <TextField label="Academic Year" fullWidth value={formatValue(application.academicYear)} InputProps={{ readOnly: true }} />
                                    </Grid>
                                </Grid>
                            </SectionCard>

                            <SectionCard title="Parent / Guardian Details">
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={4}><TextField label="Father Name" fullWidth value={studentForm.fatherName} onChange={(e) => setStudentForm({ ...studentForm, fatherName: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Father Mobile" fullWidth value={studentForm.fatherMobile} onChange={(e) => setStudentForm({ ...studentForm, fatherMobile: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Father Email" fullWidth value={studentForm.fatherEmail} onChange={(e) => setStudentForm({ ...studentForm, fatherEmail: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Mother Name" fullWidth value={studentForm.motherName} onChange={(e) => setStudentForm({ ...studentForm, motherName: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Mother Mobile" fullWidth value={studentForm.motherMobile} onChange={(e) => setStudentForm({ ...studentForm, motherMobile: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Mother Email" fullWidth value={studentForm.motherEmail} onChange={(e) => setStudentForm({ ...studentForm, motherEmail: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Guardian Name" fullWidth value={studentForm.guardianName} onChange={(e) => setStudentForm({ ...studentForm, guardianName: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Guardian Mobile" fullWidth value={studentForm.guardianMobile} onChange={(e) => setStudentForm({ ...studentForm, guardianMobile: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Guardian Email" fullWidth value={studentForm.guardianEmail} onChange={(e) => setStudentForm({ ...studentForm, guardianEmail: e.target.value })} /></Grid>
                                </Grid>
                            </SectionCard>

                            <SectionCard title="Address Details">
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={8}><TextField label="Address" fullWidth value={studentForm.address} onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="City" fullWidth value={studentForm.city} onChange={(e) => setStudentForm({ ...studentForm, city: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="District" fullWidth value={studentForm.district} onChange={(e) => setStudentForm({ ...studentForm, district: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="State" fullWidth value={studentForm.state} onChange={(e) => setStudentForm({ ...studentForm, state: e.target.value })} /></Grid>
                                    <Grid item xs={12} md={4}><TextField label="Pincode" fullWidth value={studentForm.pincode} onChange={(e) => setStudentForm({ ...studentForm, pincode: e.target.value })} /></Grid>
                                </Grid>
                            </SectionCard>

                            <SectionCard title="Academic Qualification">
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: "#fbfdff" }}>
                                            <Typography fontWeight={800} sx={{ mb: 1 }}>SSC (Grade 10)</Typography>
                                            <InfoGrid items={[
                                                { label: "School", value: application.sscDetails?.schoolName },
                                                { label: "Board", value: application.sscDetails?.board },
                                                { label: "Passing Year", value: application.sscDetails?.passingYear },
                                                { label: "Score", value: application.sscDetails?.scoreValue ? `${application.sscDetails.scoreValue} (${application.sscDetails.scoreType || "Score"})` : "" },
                                            ]} />
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: "#fbfdff" }}>
                                            <Typography fontWeight={800} sx={{ mb: 1 }}>HSC (Grade 12)</Typography>
                                            <InfoGrid items={[
                                                { label: "School", value: application.hscDetails?.schoolName },
                                                { label: "Board", value: application.hscDetails?.board },
                                                { label: "Stream", value: application.hscDetails?.stream },
                                                { label: "Score", value: application.hscDetails?.scoreValue ? `${application.hscDetails.scoreValue} (${application.hscDetails.scoreType || "Score"})` : "" },
                                            ]} />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </SectionCard>

                            <SectionCard title="Statement of Purpose">
                                <Box sx={{ p: 2, borderRadius: 2, bgcolor: "#f8fafc", border: "1px solid #eef2f7" }}>
                                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", color: "#334155", lineHeight: 1.75 }}>
                                        {application.sop || "No SOP provided."}
                                    </Typography>
                                </Box>
                            </SectionCard>
                        </Stack>
                    </Grid>

                    <Grid item xs={12} lg={4}>
                        <Stack spacing={3} sx={{ position: { lg: "sticky" }, top: { lg: 96 } }}>
                            <SectionCard title="Actions">
                                <Stack spacing={1.5}>
                                    {canDecision && (
                                        <>
                                            <Button
                                                variant="contained"
                                                color="success"
                                                fullWidth
                                                startIcon={<ApproveIcon />}
                                                onClick={openApproveDialog}
                                                disabled={submitting}
                                                sx={{ py: 1.25, fontWeight: 800 }}
                                            >
                                                Confirm Admission
                                            </Button>
                                            <Button variant="outlined" color="warning" fullWidth onClick={() => handleAction("hold")} disabled={submitting} sx={{ py: 1.15, fontWeight: 800 }}>
                                                Put on Hold
                                            </Button>
                                            <Button variant="outlined" color="error" fullWidth startIcon={<RejectIcon />} onClick={() => handleAction("reject")} disabled={submitting} sx={{ py: 1.15, fontWeight: 800 }}>
                                                Reject Application
                                            </Button>
                                        </>
                                    )}
                                    <Button variant="outlined" startIcon={<DownloadIcon />} onClick={generateApplicationLetter} disabled={submitting} sx={{ py: 1.15, fontWeight: 800 }}>
                                        Generate Provisional Letter
                                    </Button>
                                </Stack>
                            </SectionCard>

                            <SectionCard title="Uploaded Documents" subtitle={`${documents.length} document${documents.length === 1 ? "" : "s"} available`}>
                                <Stack spacing={1.25}>
                                    {documents.length ? documents.map(([key, value]) => (
                                        <Box
                                            key={key}
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1.25,
                                                p: 1.25,
                                                border: "1px solid #e2e8f0",
                                                borderRadius: 1.5,
                                                bgcolor: "#f8fafc",
                                            }}
                                        >
                                            <PdfIcon color="error" />
                                            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                                <Typography variant="body2" fontWeight={800} noWrap>
                                                    {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                                                    {value}
                                                </Typography>
                                            </Box>
                                            <IconButton size="small" component="a" href={value} target="_blank" rel="noreferrer">
                                                <DownloadIcon fontSize="small" />
                                            </IconButton>
                                        </Box>
                                    )) : (
                                        <Alert severity="info" sx={{ borderRadius: 2 }}>No documents found.</Alert>
                                    )}
                                </Stack>
                            </SectionCard>
                        </Stack>
                    </Grid>
                </Grid>
            </Container>

            <Dialog open={approveDialog.open} onClose={() => setApproveDialog({ open: false, submitting: false })} maxWidth="md" fullWidth>
                <DialogTitle>Confirm Admission</DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle1" fontWeight={800} sx={{ mt: 1, mb: 1 }}>Student Details</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}><TextField label="Full Name" required fullWidth value={approveForm.fullName} onChange={(e) => setApproveForm({ ...approveForm, fullName: e.target.value })} /></Grid>
                        <Grid item xs={12} md={6}><TextField label="Email / User ID" required fullWidth value={approveForm.email} onChange={(e) => setApproveForm({ ...approveForm, email: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Mobile No" required fullWidth value={approveForm.mobileNo} onChange={(e) => setApproveForm({ ...approveForm, mobileNo: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} fullWidth value={approveForm.dob} onChange={(e) => setApproveForm({ ...approveForm, dob: e.target.value })} /></Grid>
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
                        <Grid item xs={12} md={4}><TextField label="Aadhaar No" fullWidth value={approveForm.aadharNumber} onChange={(e) => setApproveForm({ ...approveForm, aadharNumber: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="WhatsApp No" fullWidth value={approveForm.whatsAppNumber} onChange={(e) => setApproveForm({ ...approveForm, whatsAppNumber: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Father Name" fullWidth value={approveForm.fatherName} onChange={(e) => setApproveForm({ ...approveForm, fatherName: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Father Mobile" fullWidth value={approveForm.fatherMobile} onChange={(e) => setApproveForm({ ...approveForm, fatherMobile: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Father Email" fullWidth value={approveForm.fatherEmail} onChange={(e) => setApproveForm({ ...approveForm, fatherEmail: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Mother Name" fullWidth value={approveForm.motherName} onChange={(e) => setApproveForm({ ...approveForm, motherName: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Mother Mobile" fullWidth value={approveForm.motherMobile} onChange={(e) => setApproveForm({ ...approveForm, motherMobile: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Mother Email" fullWidth value={approveForm.motherEmail} onChange={(e) => setApproveForm({ ...approveForm, motherEmail: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Guardian Name" fullWidth value={approveForm.guardianName} onChange={(e) => setApproveForm({ ...approveForm, guardianName: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Guardian Mobile" fullWidth value={approveForm.guardianMobile} onChange={(e) => setApproveForm({ ...approveForm, guardianMobile: e.target.value })} /></Grid>
                        <Grid item xs={12} md={4}><TextField label="Guardian Email" fullWidth value={approveForm.guardianEmail} onChange={(e) => setApproveForm({ ...approveForm, guardianEmail: e.target.value })} /></Grid>
                        <Grid item xs={12} md={8}><TextField label="Address" fullWidth value={approveForm.address} onChange={(e) => setApproveForm({ ...approveForm, address: e.target.value })} /></Grid>
                        <Grid item xs={12} md={3}><TextField label="City" fullWidth value={approveForm.city} onChange={(e) => setApproveForm({ ...approveForm, city: e.target.value })} /></Grid>
                        <Grid item xs={12} md={3}><TextField label="District" fullWidth value={approveForm.district} onChange={(e) => setApproveForm({ ...approveForm, district: e.target.value })} /></Grid>
                        <Grid item xs={12} md={3}><TextField label="State" fullWidth value={approveForm.state} onChange={(e) => setApproveForm({ ...approveForm, state: e.target.value })} /></Grid>
                        <Grid item xs={12} md={3}><TextField label="Pincode" fullWidth value={approveForm.pincode} onChange={(e) => setApproveForm({ ...approveForm, pincode: e.target.value })} /></Grid>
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
                        <Grid item xs={12} md={4}>
                            <TextField type="number" label="Concession" fullWidth value={approveForm.concession} onChange={(e) => setApproveForm({ ...approveForm, concession: e.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Button fullWidth variant="outlined" onClick={fetchFees} disabled={fetchingFees} sx={{ height: "56px" }}>
                                {fetchingFees ? "Loading..." : "Load Fee Rows"}
                            </Button>
                        </Grid>
                    </Grid>

                    <Paper variant="outlined" sx={{ mt: 3, p: 2, bgcolor: "#f8fafc" }}>
                        <Typography fontWeight={700} sx={{ mb: 1 }}>Selected Fee Rows</Typography>
                        {feeRows.length ? feeRows.map((fee) => (
                            <Stack key={fee._id} direction="row" justifyContent="space-between" sx={{ py: 0.5 }}>
                                <Typography variant="body2">
                                    {fee.feeeitem || fee.feeitem || "Fee"}
                                    <Typography component="span" variant="caption" color="text.secondary"> {fee.feegroup ? `(${fee.feegroup})` : ""}</Typography>
                                </Typography>
                                <Typography variant="body2" fontWeight={700}>Rs. {Number(fee.amount || 0).toLocaleString("en-IN")}</Typography>
                            </Stack>
                        )) : <Typography color="text.secondary" variant="body2">Load fee rows before confirming admission.</Typography>}
                    </Paper>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setApproveDialog({ open: false, submitting: false })}>Cancel</Button>
                    <Button onClick={() => confirmApprove(false)} disabled={approveDialog.submitting} variant="contained" color="success">Confirm</Button>
                    <Button onClick={() => confirmApprove(true)} disabled={approveDialog.submitting} variant="contained" startIcon={<PdfIcon />}>Confirm & PDF</Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ApplicationDetailsView;
