import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  MenuItem,
  Grid,
  Button,
  CircularProgress
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { ArrowBack, Download } from "@mui/icons-material";
import * as XLSX from "xlsx";
import ep1 from '../api/ep1';
import global1 from './global1';

const StudentListds = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20
  });
  const [totalRows, setTotalRows] = useState(0);

  // Filter states
  const [filters, setFilters] = useState({
    programcode: '',
    semester: '',
    section: '',
    admissionyear: '',
    category: '',
    department: '',
    search: ''
  });

  // Filter options from database
  const [filterOptions, setFilterOptions] = useState({
    programcodes: [],
    semesters: [],
    sections: [],
    academicyears: [],
    categories: [],
    departments: []
  });

  // Fetch filter options
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const response = await ep1.get('/api/v2/getstudentfilteroptions', {
          params: { colid: global1.colid }
        });
        if (response.data.status === 'Success') {
          setFilterOptions(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };

    if (global1.colid) {
      fetchFilterOptions();
    }
  }, []);

  // Fetch students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await ep1.get('/api/v2/getfilteredstudentsds', {
        params: {
          colid: global1.colid,
          page: paginationModel.page + 1,
          limit: paginationModel.pageSize,
          ...filters
        }
      });

      if (response.data.status === 'Success') {
        setStudents(response.data.data);
        setTotalRows(response.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (global1.colid) {
      fetchStudents();
    }
  }, [paginationModel, filters]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    setPaginationModel({ page: 0, pageSize: paginationModel.pageSize });
  };

  const handleClearFilters = () => {
    setFilters({
      programcode: '',
      semester: '',
      section: '',
      admissionyear: '',
      category: '',
      department: '',
      search: ''
    });
  };

  const handleExport = async () => {
    try {
      const response = await ep1.get('/api/v2/getfilteredstudentsds', {
        params: {
          colid: global1.colid,
          // Fetch all for export
          limit: 10000,
          ...filters
        }
      });

      if (response.data.status === 'Success' && response.data.data.length > 0) {
        const ws = XLSX.utils.json_to_sheet(response.data.data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");
        XLSX.writeFile(wb, "students_export.xlsx");
      } else {
        alert("No data to export");
      }
    } catch (error) {
      console.error('Error exporting students:', error);
      alert("Error exporting data");
    }
  };

  // Define columns for all fields except password, comments, colid, lastlogin
  const columns = [
    { field: 'regno', headerName: 'Registration No', width: 150 },
    { field: 'rollno', headerName: 'Roll No', width: 130 },
    { field: 'name', headerName: 'Student Name', width: 180 },
    { field: 'phone', headerName: 'Mobileno', width: 130 },
    { field: 'email', headerName: 'Email ID', width: 200 },
    { field: 'programcode', headerName: 'Program', width: 120 },
    { field: 'semester', headerName: 'Semester/Year', width: 130 },
    { field: 'admissionyear', headerName: 'Admission Year', width: 130 },
    { field: 'department', headerName: 'Branch/School', width: 150 },
    { field: 'category', headerName: 'Category', width: 120 },
    { field: 'gender', headerName: 'Gender', width: 100 },
    { field: 'dob', headerName: 'DOB', width: 110 },
    { field: 'fathername', headerName: 'Father Name', width: 160 },
    { field: 'mothername', headerName: 'Mother Name', width: 160 },
    { field: 'address', headerName: 'Address', width: 200 },
    { field: 'state', headerName: 'State', width: 130 },
    { field: 'district', headerName: 'District', width: 130 },
    { field: 'pincode', headerName: 'Pin Code', width: 110 },
    { field: 'board', headerName: 'Board', width: 150 },
    { field: 'adhaarno', headerName: 'Aadhar No', width: 150 },
    { field: 'abcid', headerName: 'ABC ID', width: 150 }
  ];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>

        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Button
              variant="contained"
              startIcon={<ArrowBack />}
              onClick={() => navigate('/dashmncas11admin')}
              sx={{ backgroundColor: '#1976d2', '&:hover': { backgroundColor: '#1565c0' } }}
            >
              Back
            </Button>
            <Button
              variant="outlined"
              color="success"
              startIcon={<Download />}
              onClick={handleExport}
              sx={{ ml: 2 }}
            >
              Export
            </Button>
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Student Database
          </Typography>
        </Box>

        {/* Filter Section */}
        <Box sx={{ mb: 3, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Program"
                value={filters.programcode}
                onChange={(e) => handleFilterChange('programcode', e.target.value)}
                size="small"
              >
                <MenuItem value="">All</MenuItem>
                {filterOptions.programcodes.map((code) => (
                  <MenuItem key={code} value={code}>{code}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Branch/Dept"
                value={filters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
                size="small"
              >
                <MenuItem value="">All</MenuItem>
                {filterOptions.departments.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Category"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                size="small"
              >
                <MenuItem value="">All</MenuItem>
                {filterOptions.categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                label="Year"
                value={filters.admissionyear}
                onChange={(e) => handleFilterChange('admissionyear', e.target.value)}
                size="small"
              >
                <MenuItem value="">All</MenuItem>
                {filterOptions.academicyears.map((year) => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Search"
                placeholder="Name, Reg No, Roll No, Email, Phone"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                size="small"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button size="small" onClick={handleClearFilters}>
              Reset Filters
            </Button>
          </Box>
        </Box>

        {/* Data Grid */}
        <Box sx={{ height: 650, width: '100%' }}>
          <DataGrid
            rows={students}
            columns={columns}
            loading={loading}
            getRowId={(row) => row._id}
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 20, 50, 100]}
            rowCount={totalRows}
            disableRowSelectionOnClick
            sx={{
              '& .MuiDataGrid-columnHeader': {
                backgroundColor: '#f1f5f9',
                fontWeight: 700,
              },
            }}
          />
        </Box>
      </Paper>
    </Container>

  );
};

export default StudentListds;
