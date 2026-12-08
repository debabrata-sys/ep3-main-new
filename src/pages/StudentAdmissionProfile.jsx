import React, { useEffect, useState } from "react";
import {
    Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container,
    Grid, Link, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow,
    TextField, Typography
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import ep1 from "../api/ep1";
import global1 from "./global1";

const labelize = (key) => key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());

const FieldGrid = ({ title, data }) => {
    const entries = Object.entries(data || {}).filter(([key, value]) => value !== undefined && value !== null && value !== "" && !["_id", "__v", "password"].includes(key));
    return (
        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2 }}>
            <CardContent>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>{title}</Typography>
                <Grid container spacing={2}>
                    {entries.map(([key, value]) => (
                        <Grid item xs={12} md={4} key={key}>
                            <Typography variant="caption" color="text.secondary">{labelize(key)}</Typography>
                            <Typography variant="body2" fontWeight={600}>{typeof value === "object" ? JSON.stringify(value) : String(value)}</Typography>
                        </Grid>
                    ))}
                </Grid>
            </CardContent>
        </Card>
    );
};

const StudentAdmissionProfile = () => {
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState(params.get("regno") || params.get("email") || "");
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchProfile = async (value = query) => {
        if (!value) return;
        setLoading(true);
        setError("");
        try {
            const isEmail = value.includes("@");
            const res = await ep1.get("/api/v2/admission/student-profile", {
                params: { colid: global1.colid, [isEmail ? "email" : "regno"]: value }
            });
            setProfile(res.data.data);
            setParams(isEmail ? { email: value } : { regno: value });
        } catch (err) {
            setProfile(null);
            setError(err.response?.data?.message || "Unable to find student profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const value = params.get("regno") || params.get("email");
        if (value) fetchProfile(value);
    }, []);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f6f8fb", py: 4 }}>
            <Container maxWidth="xl">
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={800}>Student Complete Details</Typography>
                        <Typography color="text.secondary">View student profile, application data, documents and ledger in one place.</Typography>
                    </Box>
                    <Stack direction="row" gap={1}>
                        <TextField size="small" label="Reg No or Email" value={query} onChange={(e) => setQuery(e.target.value)} />
                        <Button variant="contained" onClick={() => fetchProfile()} disabled={loading}>Search</Button>
                    </Stack>
                </Stack>

                {loading && <Box sx={{ textAlign: "center", py: 6 }}><CircularProgress /></Box>}
                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                {profile && (
                    <Stack spacing={3}>
                        <Paper elevation={0} sx={{ p: 3, border: "1px solid #e2e8f0", borderRadius: 2 }}>
                            <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2}>
                                <Box>
                                    <Typography variant="h5" fontWeight={800}>{profile.user.name}</Typography>
                                    <Typography color="text.secondary">{profile.user.email} | {profile.user.phone}</Typography>
                                </Box>
                                <Stack direction="row" gap={1} flexWrap="wrap">
                                    <Chip label={`Reg No: ${profile.user.regno}`} color="primary" />
                                    <Chip label={`User ID: ${profile.user._id}`} variant="outlined" />
                                    <Chip label={profile.user.status === 1 ? "Active" : "Inactive"} color={profile.user.status === 1 ? "success" : "default"} />
                                </Stack>
                            </Stack>
                        </Paper>

                        <FieldGrid title="User Information" data={profile.user} />
                        <FieldGrid title="Admission Application" data={profile.application} />

                        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2 }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>Documents</Typography>
                                <Grid container spacing={2}>
                                    {profile.documents?.length ? profile.documents.map((doc) => (
                                        <Grid item xs={12} md={4} key={doc._id}>
                                            <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
                                                <Typography fontWeight={700}>{doc.documentname}</Typography>
                                                <Typography variant="caption" color="text.secondary">{doc.remarks || "No remarks"}</Typography>
                                                <Box sx={{ mt: 1 }}>
                                                    <Link href={doc.doclink} target="_blank" rel="noreferrer">Open document</Link>
                                                </Box>
                                            </Paper>
                                        </Grid>
                                    )) : <Grid item xs={12}><Typography color="text.secondary">No documents stored.</Typography></Grid>}
                                </Grid>
                            </CardContent>
                        </Card>

                        <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2 }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>Student Ledger</Typography>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Fee Item</TableCell>
                                            <TableCell>Group</TableCell>
                                            <TableCell>Type</TableCell>
                                            <TableCell align="right">Amount</TableCell>
                                            <TableCell align="right">Paid</TableCell>
                                            <TableCell align="right">Balance</TableCell>
                                            <TableCell>Status</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {profile.ledger?.length ? profile.ledger.map((row) => (
                                            <TableRow key={row._id}>
                                                <TableCell>{row.feeitem}</TableCell>
                                                <TableCell>{row.feegroup}</TableCell>
                                                <TableCell>{row.type}</TableCell>
                                                <TableCell align="right">Rs. {Number(row.amount || 0).toLocaleString("en-IN")}</TableCell>
                                                <TableCell align="right">Rs. {Number(row.paid || 0).toLocaleString("en-IN")}</TableCell>
                                                <TableCell align="right">Rs. {Number(row.balance || 0).toLocaleString("en-IN")}</TableCell>
                                                <TableCell>{row.status}</TableCell>
                                            </TableRow>
                                        )) : <TableRow><TableCell colSpan={7} align="center">No ledger entries.</TableCell></TableRow>}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </Stack>
                )}
            </Container>
        </Box>
    );
};

export default StudentAdmissionProfile;
