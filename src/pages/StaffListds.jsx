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

const StaffListds = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20
  });
  const [totalRows, setTotalRows] = useState(0);

  // Filter states
  const [filters, setFilters] = useState({
    role: '',
    department: '',
    search: ''
  });

  // Filter options
  const [filterOptions, setFilterOptions] = useState({
    roles: ['Admin', 'Faculty', 'Accountant', 'Librarian', 'Staff', 'Warden'],
    departments: []
  });

  // Fetch filter options (departments)
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await ep1.get('/api/v2/getstudentfilteroptions', {
          params: { colid: global1.colid }
        });
        if (response.data.status === 'Success') {
          setFilterOptions(prev => ({
            ...prev,
            departments: response.data.data.departments || []
          }));
        }
      } catch (error) {
        console.error('Error fetching departments:', error);
      }
    };

    if (global1.colid) {
      fetchDepartments();
    }
  }, []);

  // Fetch staff/users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await ep1.get('/api/v2/getfilterednonstudentsds', {
        params: {
          colid: global1.colid,
          page: paginationModel.page + 1,
          limit: paginationModel.pageSize,
          ...filters
        }
      });

      if (response.data.status === 'Success') {
        setUsers(response.data.data);
        setTotalRows(response.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (global1.colid) {
      fetchUsers();
    }
  }, [paginationModel, filters]);

  const handleExport = () => {
    const exportData = users.map(user => ({
      'College Name': user.institution || '',
      'Employee ID': user.regno || '',
      'Biometric': user.rollno || '',
      'Name': user.name || '',
      'Gender': user.gender || '',
      'Father Name': user.fathername || '',
      'Mother Name': user.mothername || '',
      'Husband Name': user.husbendname || '',
      'Date of Birth': user.dob ? new Date(user.dob).toLocaleDateString() : '',
      'Date of Joining': user.joiningdate ? new Date(user.joiningdate).toLocaleDateString() : '',
      'Date of Retirement': user.retirementdate ? new Date(user.retirementdate).toLocaleDateString() : '',
      'UID': user.semester || '',
      'Role': user.role || '',
      'Actual Basic Pay': user.basicpay || '',
      'Grade Pay': user.gradepay || '',
      'Department': user.department || '',
      'Designation': user.designation || '',
      'Mobile No': user.phone || '',
      'Email ID': user.email || '',
      'Pay Rule': user.payrule || ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Staff_List");
    XLSX.writeFile(wb, "Staff_List.xlsx");
  };

  const columns = [
    { field: 'institution', headerName: 'College Name', width: 200 },
    { field: 'regno', headerName: 'Employee ID', width: 130 },
    { field: 'rollno', headerName: 'Biometric', width: 120 },
    { 
      field: 'name', 
      headerName: 'Name', 
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      )
    },
    { field: 'gender', headerName: 'Gender', width: 100 },
    { field: 'fathername', headerName: 'Father Name', width: 150 },
    { field: 'mothername', headerName: 'Mother Name', width: 150 },
    { field: 'husbendname', headerName: 'Husband Name', width: 150 },
    { field: 'dob', headerName: 'Date of Birth', width: 140, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : '' },
    { field: 'joiningdate', headerName: 'Date of Joining', width: 150, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : '' },
    { field: 'retirementdate', headerName: 'Retirement Date', width: 150, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : '' },
    { field: 'semester', headerName: 'UID', width: 120 },
    { field: 'basicpay', headerName: 'Basic Pay', width: 120 },
    { field: 'gradepay', headerName: 'Grade Pay', width: 120 },
    { field: 'role', headerName: 'Role', width: 120 },
    { field: 'department', headerName: 'Department', width: 150 },
    { field: 'designation', headerName: 'Designation', width: 150 },
    { field: 'phone', headerName: 'Mobile', width: 130 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'payrule', headerName: 'Pay Rule', width: 120 }
  ];

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1e293b' }}>Staff Management</Typography>
            <Typography variant="body2" color="textSecondary">Manage all non-student users across institutions</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleExport}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              Export Excel
            </Button>
            <Button
              variant="text"
              startIcon={<ArrowBack />}
              onClick={() => navigate(-1)}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              Back
            </Button>
          </Box>
        </Box>

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Role"
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              size="small"
            >
              <MenuItem value="">All Roles</MenuItem>
              {filterOptions.roles.map(role => (
                <MenuItem key={role} value={role}>{role}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Department"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              size="small"
            >
              <MenuItem value="">All Departments</MenuItem>
              {filterOptions.departments.map(dept => (
                <MenuItem key={dept} value={dept}>{dept}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search by Name, ID, Mobile or Email"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              size="small"
              placeholder="Start typing to search..."
            />
          </Grid>
        </Grid>

        <Box sx={{ height: 650, width: '100%', '& .MuiDataGrid-root': { border: 'none' } }}>
          <DataGrid
            rows={users}
            columns={columns}
            getRowId={(row) => row._id}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            rowCount={totalRows}
            paginationMode="server"
            loading={loading}
            pageSizeOptions={[10, 20, 50]}
            disableRowSelectionOnClick
            sx={{
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#f8fafc',
                borderRadius: 2,
                fontWeight: 700
              },
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #f1f5f9'
              }
            }}
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default StaffListds;
