import React, { useState, useEffect } from 'react';
import { jsPDF } from "jspdf";
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  MenuItem,
  Grid,
  Button,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Save,
  Person,
  Work,
  ContactPhone,
  Badge,
  ArrowBack,
  Download
} from "@mui/icons-material";
import { useNavigate } from 'react-router-dom';
import ep1 from '../api/ep1';
import global1 from './global1';

const StaffProfileds = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    gender: "",
    photo: "",
    category: "",
    address: "",
    dob: "",
    fathername: "",
    mothername: "",
    designation: "",
    department: "",
    institution: "",
    adhaarno: "",
    wpno: "",
    joiningdate: "",
    husbendname: "",
    pan: "", // Extra field for staff
    qualification: "", // Extra field for staff
    religion: "",
    nationality: "Indian",
    ews: "No"
  });

  const [readOnlyData, setReadOnlyData] = useState({
    email: "",
    employeeId: "",
    role: "Staff"
  });

  useEffect(() => {
    if (global1.user) {
      fetchProfile();
    }
  }, [global1.user]);

  const fetchProfile = async () => {
    if (!global1.user) return;

    setLoading(true);
    try {
      const res = await ep1.get("/api/v2/ds1getstudentprofile", {
        params: { email: global1.user }
      });

      if (res.data.status === 'Success') {
        const userData = res.data.data;
        setReadOnlyData({
          email: userData.email || "",
          employeeId: userData.regno || userData.rollno || "N/A",
          role: userData.role || "Staff"
        });

        setFormData({
          name: userData.name || "",
          phone: userData.phone || "",
          gender: userData.gender || "",
          photo: userData.photo || "",
          category: userData.category || "",
          address: userData.address || "",
          dob: userData.dob ? userData.dob.split('T')[0] : "",
          fathername: userData.fathername || "",
          mothername: userData.mothername || "",
          designation: userData.designation || "",
          department: userData.department || "",
          institution: userData.institution || "",
          adhaarno: userData.adhaarno || "",
          wpno: userData.wpno || "",
          joiningdate: userData.joiningdate ? userData.joiningdate.split('T')[0] : "",
          husbendname: userData.husbendname || "",
          pan: userData.ncctype || "", // Mapping legacy field for staff
          qualification: userData.eligibilityname || "", // Mapping legacy field
          religion: userData.religion || "",
          nationality: userData.nationality || "Indian",
          ews: userData.ews || "No"
        });
      }
    } catch (err) {
      setError("Failed to load profile data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const title = "Staff Profile - " + (formData.name || "N/A");
    
    doc.setFontSize(20);
    doc.text(title, 20, 20);
    
    doc.setFontSize(12);
    doc.text("Personal Details:", 20, 40);
    doc.text("Name: " + (formData.name || "N/A"), 25, 50);
    doc.text("Employee ID: " + (readOnlyData.employeeId || "N/A"), 25, 60);
    doc.text("Email: " + (readOnlyData.email || "N/A"), 25, 70);
    doc.text("Phone: " + (formData.phone || "N/A"), 25, 80);
    doc.text("Gender: " + (formData.gender || "N/A"), 25, 90);
    doc.text("DOB: " + (formData.dob || "N/A"), 25, 100);
    doc.text("Category: " + (formData.category || "N/A"), 25, 110);
    doc.text("Religion: " + (formData.religion || "N/A"), 25, 120);
    doc.text("Nationality: " + (formData.nationality || "N/A"), 25, 130);
    doc.text("Aadhar: " + (formData.adhaarno || "N/A"), 25, 140);
    doc.text("PAN: " + (formData.pan || "N/A"), 25, 150);
    
    doc.text("Professional Details:", 20, 170);
    doc.text("Designation: " + (formData.designation || "N/A"), 25, 180);
    doc.text("Department: " + (formData.department || "N/A"), 25, 190);
    doc.text("Institution: " + (formData.institution || "N/A"), 25, 200);
    doc.text("Joining Date: " + (formData.joiningdate || "N/A"), 25, 210);
    doc.text("Highest Qualification: " + (formData.qualification || "N/A"), 25, 220);
    
    doc.text("Family & Address:", 20, 240);
    doc.text("Father's Name: " + (formData.fathername || "N/A"), 25, 250);
    doc.text("Mother's Name: " + (formData.mothername || "N/A"), 25, 260);
    doc.text("Spouse Name: " + (formData.husbendname || "N/A"), 25, 270);
    doc.text("Address: " + (formData.address || "N/A"), 25, 280);
    
    doc.save(`${formData.name || "staff"}_profile.pdf`);
  };

  const handleUpdate = async () => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      // Map back to backend fields
      const updateData = {
        ...formData,
        ncctype: formData.pan,
        eligibilityname: formData.qualification
      };

      const res = await ep1.post(`/api/v2/ds1updatestudentprofile?email=${readOnlyData.email}`, updateData);
      if (res.data.status === 'Success') {
        setMessage("Profile updated successfully!");
        setIsEditing(false);
        fetchProfile();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error updating profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.name) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#fff' }}>
        
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Avatar 
              src={formData.photo} 
              sx={{ width: 100, height: 100, bgcolor: '#f1f5f9', border: '4px solid #f8fafc' }}
            >
              <Person sx={{ fontSize: 60, color: '#94a3b8' }} />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#0f172a' }}>
                {formData.name || "Staff Member"}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <Typography variant="body2" sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 600 }}>
                  ID: {readOnlyData.employeeId}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {readOnlyData.email}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button 
              variant="outlined" 
              startIcon={<Download />}
              onClick={handleDownloadPDF}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              Download PDF
            </Button>
            {!isEditing ? (
              <Button 
                variant="contained" 
                onClick={() => setIsEditing(true)}
                sx={{ bgcolor: '#0f172a', '&:hover': { bgcolor: '#1e293b' }, borderRadius: 2, textTransform: 'none' }}
              >
                Edit Profile
              </Button>
            ) : (
              <>
                <Button 
                  variant="outlined" 
                  onClick={() => setIsEditing(false)}
                  sx={{ borderRadius: 2, textTransform: 'none' }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="contained" 
                  onClick={handleUpdate}
                  disabled={loading}
                  sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' }, borderRadius: 2, textTransform: 'none' }}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </>
            )}
          </Box>
        </Box>

        {message && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <Grid container spacing={4}>
          {/* Professional Details Section */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Work sx={{ color: '#64748b' }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#334155' }}>Professional Details</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Designation"
                  value={formData.designation}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Department"
                  value={formData.department}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Institution"
                  value={formData.institution}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Date of Joining"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={formData.joiningdate}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, joiningdate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Highest Qualification"
                  value={formData.qualification}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                />
              </Grid>
            </Grid>
          </Grid>

          {/* Personal Details Section */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, mt: 2 }}>
              <Badge sx={{ color: '#64748b' }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#334155' }}>Personal & Identity</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={formData.phone}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="WhatsApp Number"
                  value={formData.wpno}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, wpno: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  label="Gender"
                  value={formData.gender}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  label="Category"
                  value={formData.category}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {['GENERAL', 'OBC', 'SC', 'ST', 'SBC', 'SEBC'].map(cat => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              {formData.category === 'GENERAL' && (
                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    fullWidth
                    label="EWS"
                    value={formData.ews}
                    disabled={!isEditing}
                    onChange={(e) => setFormData({ ...formData, ews: e.target.value })}
                  >
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No</MenuItem>
                  </TextField>
                </Grid>
              )}
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  label="Religion"
                  value={formData.religion}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                >
                  {['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'Other'].map(r => (
                    <MenuItem key={r} value={r}>{r}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Nationality"
                  value={formData.nationality}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={formData.dob}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Aadhar Number"
                  value={formData.adhaarno}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, adhaarno: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="PAN Number"
                  value={formData.pan}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, pan: e.target.value })}
                />
              </Grid>
            </Grid>
          </Grid>

          {/* Family & Contact Section */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, mt: 2 }}>
              <ContactPhone sx={{ color: '#64748b' }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#334155' }}>Family & Address</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Father's Name"
                  value={formData.fathername}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, fathername: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Mother's Name"
                  value={formData.mothername}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, mothername: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Spouse Name"
                  value={formData.husbendname}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, husbendname: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Permanent Address"
                  value={formData.address}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        <Box sx={{ mt: 6, display: 'flex', justifyContent: 'center' }}>
          <Button 
            variant="text" 
            startIcon={<ArrowBack />} 
            onClick={() => navigate(-1)}
            sx={{ color: '#64748b', textTransform: 'none' }}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default StaffProfileds;
