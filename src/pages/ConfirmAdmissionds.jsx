import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Container,
    Box,
    Typography,
    Button,
    Paper,
    TextField,
    MenuItem,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Snackbar,
    Grid,
    CircularProgress,
    List,
    ListItem,
    ListItemText,
    Divider,
} from "@mui/material";
import {
    Add as AddIcon,
    Refresh as RefreshIcon,
    CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import {
    DataGrid,
    GridToolbarContainer,
    GridToolbarColumnsButton,
    GridToolbarFilterButton,
    GridToolbarExport,
    GridToolbarDensitySelector,
    GridToolbarQuickFilter,
} from "@mui/x-data-grid";
import ep1 from "../api/ep1";
import global1 from "./global1";
import generateAdmissionLetterPDF from "../utils/generateadmissionletter";

const currentYear = new Date().getFullYear().toString();
const normalizeStage = (value) => String(value || "").trim().toLowerCase();
const CONFIRM_ADMISSION_STAGES = ["admitted", "admission", "admission done", "fee paid", "confirm admission", "confirmed admission"];

const CustomToolbar = () => {
    return (
        <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            {(global1.role === 'Admin' || global1.role === 'All' || global1.role === 'CRM') && <GridToolbarExport />}
            <Box sx={{ flexGrow: 1 }} />
            <GridToolbarQuickFilter debounceMs={500} />
        </GridToolbarContainer>
    );
};

const ConfirmAdmissionds = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const [finalStages, setFinalStages] = useState([]);
    const [institutionDetails, setInstitutionDetails] = useState({});

    // Admission Dialog State
    const [openAdmissionDialog, setOpenAdmissionDialog] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [fetchedFees, setFetchedFees] = useState([]);
    const [feeOptionRows, setFeeOptionRows] = useState([]);
    const [fetchingFees, setFetchingFees] = useState(false);
    const [feeType, setFeeType] = useState("provisional");
    const [documentLinks, setDocumentLinks] = useState([
        { documentname: "Student Photo", doclink: "", remarks: "" },
        { documentname: "10th Marksheet", doclink: "", remarks: "" },
        { documentname: "12th Marksheet", doclink: "", remarks: "" },
        { documentname: "Leaving Certificate", doclink: "", remarks: "" },
        { documentname: "Aadhaar Card", doclink: "", remarks: "" },
    ]);
    const [admissionFormData, setAdmissionFormData] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        course_interested: "",
        regno: "",
        department: "",
        programcode: "",
        admissionyear: currentYear,
        semester: "1",
        feecategory: "",
        section: "A",
        concession: 0,
    });

    const [programs, setPrograms] = useState([]);

    const feeOptions = useMemo(() => {
        const unique = (field, rows = feeOptionRows) => [...new Set(rows.map((row) => row[field]).filter(Boolean))].sort();
        const byProgram = admissionFormData.programcode
            ? feeOptionRows.filter((row) => row.programcode === admissionFormData.programcode)
            : feeOptionRows;
        const byYear = admissionFormData.admissionyear
            ? byProgram.filter((row) => row.academicyear === admissionFormData.admissionyear)
            : byProgram;
        const bySemester = admissionFormData.semester
            ? byYear.filter((row) => String(row.semester) === String(admissionFormData.semester))
            : byYear;

        return {
            programcodes: unique("programcode"),
            academicyears: unique("academicyear", byProgram),
            semesters: unique("semester", byYear),
            feecategories: unique("feecategory", bySemester),
        };
    }, [admissionFormData.admissionyear, admissionFormData.programcode, admissionFormData.semester, feeOptionRows]);

    const totalFeeAmount = useMemo(
        () => fetchedFees.reduce((acc, curr) => acc + Number(curr.amount || 0), 0),
        [fetchedFees]
    );
    const netPayable = Math.max(0, totalFeeAmount - Number(admissionFormData.concession || 0));

    useEffect(() => {
        fetchPipelineStages();
        fetchPrograms();
        fetchInstitutionDetails();
    }, []);

    const fetchFeeOptions = useCallback(async (selectedFeeType, preferred = {}) => {
        setFetchingFees(true);
        try {
            const res = await ep1.post("/api/v2/admission/fees", {
                colid: global1.colid,
                feeType: selectedFeeType,
            });
            const rows = res.data.data || [];
            setFeeOptionRows(rows);

            const has = (field, value) => rows.some((row) => String(row[field]) === String(value));
            setAdmissionFormData((prev) => ({
                ...prev,
                programcode: has("programcode", preferred.programcode || prev.programcode) ? (preferred.programcode || prev.programcode) : "",
                admissionyear: has("academicyear", preferred.admissionyear || prev.admissionyear) ? (preferred.admissionyear || prev.admissionyear) : "",
                semester: has("semester", preferred.semester || prev.semester) ? (preferred.semester || prev.semester) : "",
                feecategory: has("feecategory", preferred.feecategory || prev.feecategory) ? (preferred.feecategory || prev.feecategory) : "",
            }));
        } catch (err) {
            setFeeOptionRows([]);
            showSnackbar(err.response?.data?.message || "Unable to load fee options", "error");
        } finally {
            setFetchingFees(false);
        }
    }, []);

    // NEW: Function to fetch applicable fees based on form criteria
    const fetchApplicableFees = async () => {
        if (!admissionFormData.programcode || !admissionFormData.admissionyear || !admissionFormData.semester) {
            showSnackbar("Please ensure Program, Year, and Semester are filled", "warning");
            return;
        }
        setFetchingFees(true);
        try {
            const res = await ep1.post("/api/v2/admission/fees", {
                colid: global1.colid,
                programcode: admissionFormData.programcode,
                academicyear: admissionFormData.admissionyear,
                semester: admissionFormData.semester,
                feecategory: admissionFormData.feecategory,
                feeType,
            });
            if (res.data.success) {
                const filtered = res.data.data.filter(f => 
                    f.programcode === admissionFormData.programcode &&
                    f.academicyear === admissionFormData.admissionyear &&
                    String(f.semester) === String(admissionFormData.semester) &&
                    (!admissionFormData.feecategory || f.feecategory === admissionFormData.feecategory)
                );
                setFetchedFees(filtered);
                if (filtered.length === 0) {
                    showSnackbar("No fee records found for this criteria", "info");
                }
            }
        } catch (err) {
            console.error("Error fetching fees:", err);
            showSnackbar("Failed to fetch applicable fees", "error");
        }
        setFetchingFees(false);
    };

    const fetchPrograms = async () => {
        try {
            const res = await ep1.get("/api/v2/getallprogramsds", {
                params: { colid: global1.colid, is_active: "Yes" }
            });
            setPrograms(res.data.data || []);
        } catch (err) {
            console.error("Error fetching programs:", err);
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

    const fetchPipelineStages = async () => {
        try {
            const res = await ep1.get("/api/v2/getallpipelinestageag", {
                params: { colid: global1.colid }
            });
            if (res.data.status === "Success") {
                const stages = res.data.data;
                const final = stages
                    .filter(s => s.is_final_stage || CONFIRM_ADMISSION_STAGES.includes(normalizeStage(s.stagename)))
                    .map(s => s.stagename);
                setFinalStages(final);
            }
        } catch (err) {
            console.error("Error fetching pipeline stages:", err);
        }
    };

    const fetchLeads = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                colid: global1.colid,
                user: global1.user,
                role: global1.role,
                pipeline_stage: "All",
                page: 1,
                pageSize: 1000
            };

            // Ideally backend should support filtering by multiple stages or we fetch all and filter here
            // For now, fetching all leads and filtering in frontend for those in final stages
            const res = await ep1.get("/api/v2/getallleadsadmin", { params });

            const allLeads = res.data.data;
            const allowedStages = new Set([
                ...finalStages.map(normalizeStage),
                ...CONFIRM_ADMISSION_STAGES,
            ]);
            const admittedLeads = allLeads.filter((lead) => {
                const stage = normalizeStage(lead.pipeline_stage);
                const status = normalizeStage(lead.leadstatus);
                return (
                    (allowedStages.has(stage) || allowedStages.has(status)) &&
                    status !== "converted"
                );
            });

            setLeads(admittedLeads);
        } catch (err) {
            console.error("Error fetching leads:", err);
            showSnackbar("Failed to fetch leads", "error");
        }
        setLoading(false);
    }, [finalStages]);

    useEffect(() => {
        fetchLeads();
    }, [finalStages, fetchLeads]);

    const handleOpenAdmissionDialog = (lead) => {
        setSelectedLead(lead);
        const matchedProgram = programs.find(p => p.course_name === lead.program || p.course_name === lead.course_interested);
        setFetchedFees([]); // Reset fees list
        setFeeOptionRows([]);
        setFeeType("provisional");
        setDocumentLinks([
            { documentname: "Student Photo", doclink: "", remarks: "" },
            { documentname: "10th Marksheet", doclink: "", remarks: "" },
            { documentname: "12th Marksheet", doclink: "", remarks: "" },
            { documentname: "Leaving Certificate", doclink: "", remarks: "" },
            { documentname: "Aadhaar Card", doclink: "", remarks: "" },
        ]);
        const nextForm = {
            name: lead.name || "",
            email: lead.email || "",
            phone: lead.phone || "",
            address: lead.address || "",
            city: lead.city || "",
            state: lead.state || "",
            course_interested: lead.course_interested || "",
            regno: "",
            department: lead.course_interested || "",
            programcode: matchedProgram ? matchedProgram.course_code : "",
            admissionyear: currentYear,
            semester: "1",
            feecategory: "",
            section: "A",
            concession: 0,
        };
        setAdmissionFormData(nextForm);
        setOpenAdmissionDialog(true);
        fetchFeeOptions("provisional", nextForm);
    };

    const generateRegno = () => {
        const sourceCode = admissionFormData.programcode || admissionFormData.department || admissionFormData.course_interested || "STU";
        const code = sourceCode.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8) || "STU";
        const year = String(admissionFormData.admissionyear || new Date().getFullYear()).split("-")[0].slice(-2);
        const suffix = Math.floor(1000 + Math.random() * 9000);
        setAdmissionFormData((prev) => ({ ...prev, regno: `${code}${year}${suffix}` }));
    };

    const handleConfirmAdmission = async (generateLetter = false) => {
        if (!admissionFormData.department || !admissionFormData.programcode) {
            showSnackbar("Please fill all required fields", "warning");
            return;
        }

        if (fetchedFees.length === 0) {
            if (!window.confirm("No fees have been processed for this student. Are you sure you want to proceed?")) return;
        }

        try {
            const payload = {
                lead_id: selectedLead._id,
                colid: global1.colid,
                feeType,
                documents: documentLinks.filter((doc) => doc.doclink?.trim()),
                ...admissionFormData
            };
            const res = await ep1.post("/api/v2/confirmadmissionds", payload);
            if (res.data.success) {
                showSnackbar("Admission Confirmed!", "success");
                if (generateLetter) {
                    await generateAdmissionLetterPDF({
                        ...admissionFormData,
                        ...res.data.data,
                        userId: res.data.data?.email,
                        feeType: feeType === "fees" ? "Fees" : "Provisional Fee",
                        feeItems: fetchedFees,
                        institution: institutionDetails,
                        colid: global1.colid,
                    });
                }
                setOpenAdmissionDialog(false);
                fetchLeads();
            } else {
                showSnackbar(res.data.message || "Failed to confirm admission", "error");
            }
        } catch (err) {
            console.error("Error confirming admission:", err);
            showSnackbar(err.response?.data?.message || "Failed to confirm admission", "error");
        }
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const columns = [
        {
            field: "name",
            headerName: "Name",
            width: 180,
            renderCell: (params) => (
                <Box sx={{ fontWeight: 600, color: "#1e293b" }}>{params.value}</Box>
            ),
        },
        { field: "phone", headerName: "Phone", width: 130 },
        { field: "email", headerName: "Email", width: 200 },
        { field: "course_interested", headerName: "Course", width: 150 },
        {
            field: "pipeline_stage",
            headerName: "Stage",
            width: 160,
            renderCell: (params) => (
                <Chip
                    label={params.value}
                    color="success"
                    size="small"
                    sx={{ borderRadius: 1, fontWeight: 500 }}
                />
            ),
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 200,
            sortable: false,
            renderCell: (params) => (
                <Button
                    variant="contained"
                    color="success"
                    size="small"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => handleOpenAdmissionDialog(params.row)}
                    sx={{ textTransform: "none", borderRadius: 2 }}
                >
                    Confirm Admission
                </Button>
            ),
        },
    ];

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, color: "#1e293b", mb: 1 }}>
                    Confirm Admissions
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Review and confirm student admissions for leads in final stages.
                </Typography>
            </Box>

            <Paper sx={{ height: 600, width: "100%", borderRadius: 4, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", overflow: "hidden" }}>
                <DataGrid
                    rows={leads}
                    columns={columns}
                    getRowId={(row) => row._id}
                    components={{ Toolbar: CustomToolbar }}
                    loading={loading}
                    sx={{
                        border: "none",
                        "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9" },
                        "& .MuiDataGrid-columnHeaders": { bgcolor: "#f8fafc", fontWeight: 700 },
                    }}
                />
            </Paper>

            {/* Admission Dialog */}
            <Dialog open={openAdmissionDialog} onClose={() => setOpenAdmissionDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>Confirm Student Admission</DialogTitle>
                <DialogContent>
                    <Alert severity="info" sx={{ mb: 2 }}>
                        This action will create a new Student account with default password <b>Password@123</b>.
                    </Alert>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                        <TextField
                            label="Student Name"
                            value={admissionFormData.name}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, name: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Email"
                            value={admissionFormData.email}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, email: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Phone"
                            value={admissionFormData.phone}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, phone: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Course"
                            value={admissionFormData.course_interested}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, course_interested: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="City"
                            value={admissionFormData.city}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, city: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="State"
                            value={admissionFormData.state}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, state: e.target.value })}
                            fullWidth
                        />

                        {/* New Fields */}
                        <TextField
                            label="Registration No"
                            value={admissionFormData.regno}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, regno: e.target.value })}
                            fullWidth
                            helperText="Generate or enter manually. Leave blank to auto-generate on confirm."
                        />
                        <Button
                            variant="outlined"
                            onClick={generateRegno}
                            sx={{ alignSelf: "flex-start", textTransform: "none", fontWeight: 700 }}
                        >
                            Generate Reg No
                        </Button>
                        <TextField
                            label="Department (Required)"
                            value={admissionFormData.department}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, department: e.target.value })}
                            fullWidth
                            required
                        />
                        <TextField
                            select
                            label="Fee Type"
                            value={feeType}
                            onChange={(e) => {
                                const nextFeeType = e.target.value;
                                setFeeType(nextFeeType);
                                setFetchedFees([]);
                                setAdmissionFormData((prev) => ({ ...prev, programcode: "", admissionyear: "", semester: "", feecategory: "" }));
                                fetchFeeOptions(nextFeeType);
                            }}
                            fullWidth
                        >
                            <MenuItem value="provisional">Provisional Fee</MenuItem>
                            <MenuItem value="fees">Fees</MenuItem>
                        </TextField>
                        <TextField
                            select
                            label="Program Code (Required)"
                            value={admissionFormData.programcode}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, programcode: e.target.value, admissionyear: "", semester: "", feecategory: "" })}
                            fullWidth
                            required
                            helperText={!admissionFormData.programcode ? "Required: Enter the course code (e.g., BSC-CS)" : ""}
                        >
                            {feeOptions.programcodes.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Admission Year"
                            value={admissionFormData.admissionyear}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, admissionyear: e.target.value, semester: "", feecategory: "" })}
                            fullWidth
                        >
                            {feeOptions.academicyears.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Semester"
                            value={admissionFormData.semester}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, semester: e.target.value, feecategory: "" })}
                            fullWidth
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((option) => (
                                <MenuItem key={option} value={String(option)}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Fee Category"
                            value={admissionFormData.feecategory}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, feecategory: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="">All Categories</MenuItem>
                            {feeOptions.feecategories.map((option) => (
                                <MenuItem key={option} value={option}>{option}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Section"
                            value={admissionFormData.section}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, section: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Concession Amount (Discount)"
                            type="number"
                            value={admissionFormData.concession}
                            onChange={(e) => setAdmissionFormData({ ...admissionFormData, concession: e.target.value })}
                            fullWidth
                            helperText="Enter the discount amount to be applied to the total fee."
                        />

                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                Fee Processing
                            </Typography>
                            <Button 
                                variant="outlined" 
                                color="secondary" 
                                size="small" 
                                onClick={fetchApplicableFees}
                                disabled={fetchingFees}
                                startIcon={fetchingFees ? <CircularProgress size={16} /> : <RefreshIcon />}
                            >
                                Process Fees
                            </Button>
                        </Box>

                        <Paper variant="outlined" sx={{ p: 1.5, mt: 1, backgroundColor: "#f8fafc" }}>
                            {fetchedFees.length > 0 ? (
                                <Box>
                                    <List dense>
                                        {fetchedFees.map((fee, idx) => (
                                            <ListItem key={idx} sx={{ px: 0 }}>
                                                <ListItemText 
                                                    primary={fee.feeeitem} 
                                                    secondary={`${fee.feegroup} | ${fee.feecategory}`} 
                                                />
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    Rs. {Number(fee.amount || 0).toLocaleString("en-IN")}
                                                </Typography>
                                            </ListItem>
                                        ))}
                                    </List>
                                    <Divider sx={{ my: 1 }} />
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="body2" color="text.secondary">Total Basic Fee:</Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Rs. {totalFeeAmount.toLocaleString("en-IN")}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="body2" color="error">Applied Concession:</Typography>
                                        <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>
                                            -Rs. {Number(admissionFormData.concession || 0).toLocaleString("en-IN")}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Net Payable:</Typography>
                                        <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 800 }}>
                                            Rs. {netPayable.toLocaleString("en-IN")}
                                        </Typography>
                                    </Box>
                                </Box>
                            ) : (
                                <Typography variant="body2" color="text.secondary" align="center">
                                    Click "Process Fees" to see the applicable fee structure for this student.
                                </Typography>
                            )}
                        </Paper>

                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            Student Documents
                        </Typography>
                        {documentLinks.map((doc, index) => (
                            <Grid container spacing={1} key={doc.documentname} alignItems="center">
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        label="Document"
                                        size="small"
                                        value={doc.documentname}
                                        onChange={(e) => {
                                            const next = [...documentLinks];
                                            next[index].documentname = e.target.value;
                                            setDocumentLinks(next);
                                        }}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={12} sm={5}>
                                    <TextField
                                        label="Document Link"
                                        size="small"
                                        value={doc.doclink}
                                        onChange={(e) => {
                                            const next = [...documentLinks];
                                            next[index].doclink = e.target.value;
                                            setDocumentLinks(next);
                                        }}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={12} sm={3}>
                                    <TextField
                                        label="Remarks"
                                        size="small"
                                        value={doc.remarks}
                                        onChange={(e) => {
                                            const next = [...documentLinks];
                                            next[index].remarks = e.target.value;
                                            setDocumentLinks(next);
                                        }}
                                        fullWidth
                                    />
                                </Grid>
                            </Grid>
                        ))}
                        <Button
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => setDocumentLinks([...documentLinks, { documentname: "", doclink: "", remarks: "" }])}
                            sx={{ alignSelf: "flex-start" }}
                        >
                            Add Document
                        </Button>
                    </Box>

                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpenAdmissionDialog(false)} color="inherit">Cancel</Button>
                    <Button onClick={() => handleConfirmAdmission(false)} variant="contained" color="success">
                        Confirm & Create Student
                    </Button>
                    <Button onClick={() => handleConfirmAdmission(true)} variant="contained">
                        Confirm & Generate PDF
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default ConfirmAdmissionds;
