import React, { useState, useEffect } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Grid, Dialog, DialogTitle,
    DialogContent, DialogActions, IconButton
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ep1 from '../api/ep1';
import global1 from './global1';

const POPrintConfigds2 = () => {
    const [configs, setConfigs] = useState([]);
    const [open, setOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    const [formData, setFormData] = useState({
        configname: '',
        institutionname: '',
        address: '',
        phone: '',
        shortname: ''
    });

    useEffect(() => {
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallpoprintconfigds2?colid=${global1.colid}`);
            if (res.data.success) {
                setConfigs(res.data.data.map(item => ({ ...item, id: item._id })));
            }
        } catch (error) {
            console.error('Error fetching PO configs:', error);
        }
    };

    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setEditMode(false);
        setCurrentId(null);
        setFormData({ configname: '', institutionname: '', address: '', phone: '', shortname: '' });
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSave = async () => {
        try {
            const payload = { ...formData, colid: global1.colid, user: global1.user };
            if (editMode) {
                await ep1.post(`/api/v2/updatepoprintconfigds2?id=${currentId}`, payload);
            } else {
                await ep1.post('/api/v2/addpoprintconfigds2', payload);
            }
            fetchConfigs();
            handleClose();
        } catch (error) {
            console.error('Error saving PO config:', error);
            alert('Failed to save configuration');
        }
    };

    const handleEdit = (row) => {
        setEditMode(true);
        setCurrentId(row._id);
        setFormData({
            configname: row.configname || '',
            institutionname: row.institutionname || '',
            address: row.address || '',
            phone: row.phone || '',
            shortname: row.shortname || ''
        });
        handleOpen();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this configuration?')) return;
        try {
            await ep1.get(`/api/v2/deletepoprintconfigds2?id=${id}`);
            fetchConfigs();
        } catch (error) {
            console.error('Error deleting PO config:', error);
            alert('Failed to delete configuration');
        }
    };

    const columns = [
        { field: 'configname', headerName: 'Config Name', flex: 1 },
        { field: 'institutionname', headerName: 'Institution Name', flex: 1.5 },
        { field: 'address', headerName: 'Address', flex: 2 },
        { field: 'phone', headerName: 'Phone', flex: 1 },
        { field: 'shortname', headerName: 'Short Name', flex: 1 },
        {
            field: 'actions', headerName: 'Actions', width: 120,
            renderCell: (params) => (
                <Box>
                    <IconButton size="small" color="primary" onClick={() => handleEdit(params.row)}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(params.row._id)}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            )
        }
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 3 }}>PO Print Configuration</Typography>
            <Button variant="contained" color="primary" onClick={handleOpen} sx={{ mb: 2 }}>
                Add Configuration
            </Button>
            <Paper sx={{ height: 400, width: '100%' }}>
                <DataGrid
                    rows={configs}
                    columns={columns}
                    pageSize={5}
                    rowsPerPageOptions={[5, 10]}
                    disableSelectionOnClick
                />
            </Paper>

            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>{editMode ? 'Edit Configuration' : 'Add Configuration'}</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Configuration Name" name="configname" value={formData.configname} onChange={handleChange} required />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Institution Name" name="institutionname" value={formData.institutionname} onChange={handleChange} required />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Address" name="address" value={formData.address} onChange={handleChange} multiline rows={2} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Short Name (Footer)" name="shortname" value={formData.shortname} onChange={handleChange} />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!formData.configname || !formData.institutionname}>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default POPrintConfigds2;
