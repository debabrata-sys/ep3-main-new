import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
    Box,
    Typography,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Chip,
    Button,
    Paper,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Switch,
    FormControlLabel,
    Autocomplete,
    CircularProgress
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from 'xlsx';
import ep1 from '../api/ep1';
import global1 from './global1';
import POInvoiceTemplate2 from './POInvoiceTemplate2';
import ImprestManagerds2 from './ImprestManagerds2';
import PRTemplate2 from './PRTemplate2';

const wideDataGridSx = {
    '& .MuiDataGrid-columnHeaders': {
        backgroundColor: '#fafafa',
        borderBottom: '1px solid #d8dde6',
    },
    '& .MuiDataGrid-columnHeaderTitleContainer': {
        justifyContent: 'center',
    },
    '& .MuiDataGrid-columnHeaderTitle': {
        fontWeight: 600,
        textAlign: 'center',
        whiteSpace: 'normal',
        lineHeight: 1.2,
    },
    '& .MuiDataGrid-cell': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        borderBottom: '1px solid #edf0f3',
        lineHeight: 1.35,
    },
    '& .MuiDataGrid-cellContent': {
        width: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    '& .MuiDataGrid-virtualScroller': {
        overflow: 'auto',
        scrollbarWidth: 'auto',
        scrollbarColor: '#8a8f98 #eef1f5',
    },
    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': {
        width: 18,
        height: 18,
    },
    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb': {
        backgroundColor: '#8a8f98',
        borderRadius: 8,
        border: '3px solid #f4f6f8',
    },
    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-track': {
        backgroundColor: '#eef1f5',
        borderRadius: 8,
    },
};

const columnWidths = {
    name: 190,
    user: 230,
    itemname: 230,
    itemcode: 140,
    store: 140,
    storeid: 260,
    reqdate: 180,
    quantity: 120,
    orderedQuantity: 170,
    reqstatus: 150,
    prnumber: 180,
    category: 150,
    itemtype: 150,
    departmentname: 190,
    assignedToName: 200,
    assignedTo: 200,
    poid: 160,
    vendor: 210,
    postatus: 150,
    price: 130,
    creatorName: 190,
    updatedate: 180,
    total: 130,
    make: 150,
    dimension: 160,
};

const getColumnWidth = (field) => columnWidths[field] || 160;

const exportDate = () => new Date().toISOString().slice(0, 10);

const formatExportValue = (value) => {
    if (value === undefined || value === null) return '';
    if (value instanceof Date) return value.toLocaleString('en-GB');
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? value : parsed.toLocaleString('en-GB');
    }
    if (Array.isArray(value) || typeof value === 'object') return JSON.stringify(value);
    return value;
};

const normalizeDateValue = (value) => {
    if (!value) return null;
    if (value instanceof Date || typeof value === 'string' || typeof value === 'number') return value;
    if (typeof value !== 'object') return null;

    if (value.$date) return value.$date;
    if (value.date) return value.date;
    if (value.iso) return value.iso;
    if (value.value) return value.value;
    if (typeof value.seconds === 'number') return value.seconds * 1000;
    if (typeof value._seconds === 'number') return value._seconds * 1000;
    if (value.year && value.month && value.day) return new Date(value.year, Number(value.month) - 1, value.day);

    return null;
};

const formatDateValue = (value) => {
    const normalized = normalizeDateValue(value);
    if (!normalized) return 'N/A';

    const date = new Date(normalized);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString('en-GB');
};

const toExportHeader = (key) =>
    key
        .replace(/_/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\b\w/g, (char) => char.toUpperCase());

const buildExportRows = (rows) => {
    const unwantedFields = new Set(['id', '__v', 'approvalLog', 'level', 'level1_status', 'level2_status']);
    return rows.map((row) =>
        Object.keys(row).reduce((acc, key) => {
            if (!unwantedFields.has(key)) {
                acc[toExportHeader(key)] = formatExportValue(row[key]);
            }
            return acc;
        }, {})
    );
};

const writeXlsx = (rows, sheetName, fileName) => {
    if (!rows || rows.length === 0) {
        alert('No data to export');
        return;
    }
    const ws = XLSX.utils.json_to_sheet(buildExportRows(rows));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${fileName}_${exportDate()}.xlsx`);
};

const appendQueryParam = (url, key, value) => {
    if (value === undefined || value === null || value === '') return url;
    return `${url}&${key}=${encodeURIComponent(value)}`;
};

const PurchaseOrderDashboardds2 = ({ role }) => {
    const currentRole = global1.role;

    const [tabValue, setTabValue] = useState(0);
    // Data States
    const [storeRequests, setStoreRequests] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [allItems, setAllItems] = useState([]);
    const [vendorItems, setVendorItems] = useState([]); // All vendor items
    const [filteredItems, setFilteredItems] = useState([]); // Items for selected vendor
    const [purchaseOrders, setPurchaseOrders] = useState([]);

    // For New/Edit PO
    const [selectedVendor, setSelectedVendor] = useState('');
    const [poItems, setPoItems] = useState([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingPOId, setEditingPOId] = useState(null);
    const [editingPOObj, setEditingPOObj] = useState(null);
    const [activeStoreRequestId, setActiveStoreRequestId] = useState(null); // Track which request is being processed

    // View PO State
    const [openViewModal, setOpenViewModal] = useState(false);
    const [viewPOData, setViewPOData] = useState(null);
    const [viewPOItems, setViewPOItems] = useState([]);
    const [viewVendorData, setViewVendorData] = useState(null);

    // PR Preview and History State
    const [openPreviewModal, setOpenPreviewModal] = useState(false);
    const [previewPRData, setPreviewPRData] = useState(null);
    const [poPrintConfigs, setPoPrintConfigs] = useState([]);
    const [selectedPoConfigId, setSelectedPoConfigId] = useState('');
    const [openViewPOModal, setOpenViewPOModal] = useState(false);
    const [historyTabStatus, setHistoryTabStatus] = useState('All');
    const [historyRequests, setHistoryRequests] = useState([]);
    const [historyRowCount, setHistoryRowCount] = useState(0);
    const [historyPaginationModel, setHistoryPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [historyLoading, setHistoryLoading] = useState(false);

    // Add Item to PO Form
    const [selectedItem, setSelectedItem] = useState(''); // This will be vendoritemds2._id
    const [newItemQty, setNewItemQty] = useState('');
    const [newItemPrice, setNewItemPrice] = useState('');
    const [newItemMake, setNewItemMake] = useState('');
    const [newItemDimension, setNewItemDimension] = useState('');

    // Dynamic Institution Details for PO View
    const [instName, setInstName] = useState("");
    const [instAddress, setInstAddress] = useState("");
    const [instPhone, setInstPhone] = useState('');
    const [instShortName, setInstShortName] = useState('');
    const [globalMake, setGlobalMake] = useState('');
    const [isAmendment, setIsAmendment] = useState(false);

    // Add to PO / Open PO Modal State
    const [openPOModal, setOpenPOModal] = useState(false);
    const [selectedPRForPO, setSelectedPRForPO] = useState(null);
    const [poModalVendor, setPoModalVendor] = useState('');
    const [matchingDraftPOs, setMatchingDraftPOs] = useState([]);
    const [selectedDraftPO, setSelectedDraftPO] = useState('');

    // Budget Tracking State
    const [availableBudget, setAvailableBudget] = useState(null);
    const [budgetCategory, setBudgetCategory] = useState('');

    // Dynamic Approval State
    const [approvalConfig, setApprovalConfig] = useState([]);

    // Dynamic PO Config State
    const [poConfig, setPoConfig] = useState({ notes: '', terms: '' });

    // Pagination State
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [storeRequestSearch, setStoreRequestSearch] = useState('');

    // View PO - Additional details
    const [viewVendorSchedules, setViewVendorSchedules] = useState([]);
    const [viewBudgetSummary, setViewBudgetSummary] = useState([]);
    const [isPoDetailsLoading, setIsPoDetailsLoading] = useState(false);

    // Hold/Reject Reason Dialog
    const [holdRejectDialogOpen, setHoldRejectDialogOpen] = useState(false);
    const [holdRejectAction, setHoldRejectAction] = useState('');
    const [holdRejectRow, setHoldRejectRow] = useState(null);
    const [holdRejectReasonText, setHoldRejectReasonText] = useState('');

    // PR Assigned and PR Pending tabs
    const [prAssignedRequests, setPrAssignedRequests] = useState([]);
    const [prAssignedRowCount, setPrAssignedRowCount] = useState(0);
    const [prAssignedPaginationModel, setPrAssignedPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [prAssignedLoading, setPrAssignedLoading] = useState(false);
    const [prPendingRequests, setPrPendingRequests] = useState([]);
    const [prPendingRowCount, setPrPendingRowCount] = useState(0);
    const [prPendingPaginationModel, setPrPendingPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [prPendingLoading, setPrPendingLoading] = useState(false);

    // Selected PRs for bulk operations
    const [selectedPRs, setSelectedPRs] = useState([]);

    useEffect(() => {
        setPaginationModel({ page: 0, pageSize: 10 });
    }, [tabValue]);

    useEffect(() => {
        setLoading(true);

        const fetchData = async () => {
            const page = paginationModel.page + 1;
            const limit = paginationModel.pageSize;

            if (tabValue === 0) {
                await fetchStoreRequests(page, limit);
                await fetchPrConfig();
            }

            if (tabValue === 1) { await fetchPrAssigned(); }
            if (tabValue === 2) { await fetchPrPending(); }

            if (tabValue === 3) {
                await fetchStoreRequests(); // Fetch PRs for the dropdown
                fetchVendors(); fetchAllItems(); fetchVendorItems(); fetchPoConfig();
            }

            if (tabValue === 4) { await fetchPOs(page, limit); fetchApprovalConfig(); fetchPoConfig(); }

            if (tabValue === 6) {
                await fetchHistoryRequests();
                await fetchPrConfig();
            }

            setLoading(false);
        };
        fetchData();
        fetchPOConfigs();
    }, [tabValue, paginationModel, global1.colid, storeRequestSearch]);

    useEffect(() => {
        if (tabValue === 6) fetchHistoryRequests();
    }, [historyTabStatus, historyPaginationModel]);

    useEffect(() => {
        if (tabValue === 1) fetchPrAssigned();
    }, [prAssignedPaginationModel]);

    useEffect(() => {
        if (tabValue === 2) fetchPrPending();
    }, [prPendingPaginationModel]);

    const fetchHistoryRequests = async () => {
        setHistoryLoading(true);
        try {
            const page = historyPaginationModel.page + 1;
            const limit = historyPaginationModel.pageSize;
            const statusFilter = historyTabStatus !== 'All' ? `&reqstatus=${historyTabStatus}` : '';

            let url;
            const currentRole = role || global1.role;
            if (currentRole === 'OE' || currentRole === 'PE') {
                url = `/api/v2/getAssignedRequisitions2?colid=${global1.colid}&page=${page}&limit=${limit}&user=${global1.user}${statusFilter}`;
            } else {
                url = `/api/v2/getallstorerequisationds2?colid=${global1.colid}&page=${page}&limit=${limit}${statusFilter}`;
            }

            const response = await ep1.get(url);
            const reqs = response.data.data.requisitions || [];
            setHistoryRequests(reqs.map(r => ({ ...r, id: r._id })));
            setHistoryRowCount(response.data.total || response.data.count || 0);
        } catch (error) {
            console.error("Error fetching history requests", error);
        } finally {
            setHistoryLoading(false);
        }
    };

    const fetchPrAssigned = async () => {
        setPrAssignedLoading(true);
        try {
            const page = prAssignedPaginationModel.page + 1;
            const limit = prAssignedPaginationModel.pageSize;
            const url = `/api/v2/getallstorerequisationds2?colid=${global1.colid}&page=${page}&limit=${limit}&reqstatus=Assigned`;
            const response = await ep1.get(url);
            const reqs = response.data.data.requisitions || [];
            setPrAssignedRequests(reqs.map(r => ({ ...r, id: r._id })));
            setPrAssignedRowCount(response.data.total || response.data.count || 0);
        } catch (error) {
            console.error("Error fetching PR Assigned", error);
        } finally {
            setPrAssignedLoading(false);
        }
    };

    const fetchPrPending = async () => {
        setPrPendingLoading(true);
        try {
            const page = prPendingPaginationModel.page + 1;
            const limit = prPendingPaginationModel.pageSize;
            const url = `/api/v2/getallstorerequisationds2?colid=${global1.colid}&page=${page}&limit=${limit}&reqstatus=Pending`;
            const response = await ep1.get(url);
            const reqs = response.data.data.requisitions || [];
            setPrPendingRequests(reqs.map(r => ({ ...r, id: r._id })));
            setPrPendingRowCount(response.data.total || response.data.count || 0);
        } catch (error) {
            console.error("Error fetching PR Pending", error);
        } finally {
            setPrPendingLoading(false);
        }
    };

    const fetchPOConfigs = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallpoprintconfigds2?colid=${global1.colid}`);
            if (res.data.success) {
                setPoPrintConfigs(res.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching PO Configs', error);
        }
    };

    const fetchPrConfig = async () => {
        try {
            const res = await ep1.get(`/api/v2/getprconfigds2?colid=${global1.colid}`);
            if (res.data.data) {
                setInstName(res.data.data.institutionname || "");
                setInstAddress(res.data.data.address || "");
                setInstPhone(res.data.data.phone || "");
                setInstShortName(res.data.data.prshort || "");
            }
        } catch (e) {
            console.error("Error fetching PR config:", e);
        }
    };

    const fetchPoConfig = async () => {
        try {
            const res = await ep1.get(`/api/v2/getpoconfigds2?colid=${global1.colid}`);
            if (res.data.data) setPoConfig(res.data.data);
        } catch (e) { console.error("Error fetching PO config", e); }
    };

    const fetchApprovalConfig = async () => {
        try {
            const response = await ep1.get(`/api/v2/getapprovalconfig2?colid=${global1.colid}&module=Purchase Order`);
            setApprovalConfig(response.data.data);
        } catch (error) { console.error('Error fetching config:', error); }
    };

    const fetchStoreRequests = async (page, limit, status) => {
        try {
            let url;
            const currentRole = role || global1.role;
            const statusFilter = status ? `&reqstatus=${status}` : '';

            if (currentRole === 'OE' || currentRole === 'PE' || currentRole === 'SPE') {
                url = page ? `/api/v2/getAssignedRequisitions2?colid=${global1.colid}&page=${page}&limit=${limit}&user=${global1.user}${statusFilter}`
                    : `/api/v2/getAssignedRequisitions2?colid=${global1.colid}&user=${global1.user}${statusFilter}`;
            } else {
                url = page ? `/api/v2/getallstorerequisationds2?colid=${global1.colid}&page=${page}&limit=${limit}${statusFilter}`
                    : `/api/v2/getallstorerequisationds2?colid=${global1.colid}${statusFilter}`;
            }
            url = appendQueryParam(url, 'search', storeRequestSearch.trim());
            url = appendQueryParam(url, 'excludePendingApproval', 'true');

            const response = await ep1.get(url);
            let reqs = response.data.data.requisitions || [];
            reqs = reqs.filter(r => r.reqstatus !== 'Pending Approval');
            setStoreRequests(reqs.map(r => ({ ...r, id: r._id })));
            if (page) setRowCount(response.data.total || response.data.count || 0);
        } catch (error) { console.error(error); }
    };

    const refreshPrTables = () => {
        fetchStoreRequests(paginationModel.page + 1, paginationModel.pageSize);
        fetchPrAssigned();
        fetchPrPending();
        fetchHistoryRequests();
    };

    const fetchVendors = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallvendords2?colid=${global1.colid}`);
            setVendors(response.data.data.vendors || response.data.data || []);
        } catch (error) { console.error(error); }
    };

    const fetchAllItems = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallitemmasterds2?colid=${global1.colid}`);
            setAllItems(response.data.data.items || []);
        } catch (error) { console.error(error); }
    };

    const fetchVendorItems = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallvendoritemds2?colid=${global1.colid}`);
            setVendorItems(response.data.data.vendorItems || []);
        } catch (error) { console.error(error); }
    };

    const fetchPOs = async (page, limit) => {
        try {
            const url = page ? `/api/v2/getallstorepoorderds2?colid=${global1.colid}&page=${page}&limit=${limit}&poType=Standard` : `/api/v2/getallstorepoorderds2?colid=${global1.colid}&poType=Standard`;
            const response = await ep1.get(url);
            const orders = response.data.data.poOrders || [];
            setPurchaseOrders(orders.map(p => ({ ...p, id: p._id })));
            if (page) setRowCount(response.data.total || response.data.count || 0);
        } catch (error) { console.error(error); }
    };

    const handleExportStoreRequests = async () => {
        try {
            const currentRole = role || global1.role;
            let url = currentRole === 'OE' || currentRole === 'PE' || currentRole === 'SPE'
                ? `/api/v2/getAssignedRequisitions2?colid=${global1.colid}&user=${global1.user}`
                : `/api/v2/getallstorerequisationds2?colid=${global1.colid}`;
            url = appendQueryParam(url, 'search', storeRequestSearch.trim());
            url = appendQueryParam(url, 'excludePendingApproval', 'true');
            const response = await ep1.get(url);
            const rows = (response.data.data.requisitions || [])
                .filter(r => r.reqstatus !== 'Pending Approval')
                .map(r => ({ ...r, id: r._id }));
            writeXlsx(rows, 'Store Requests', 'store_requests_export');
        } catch (error) {
            console.error(error);
            alert('Failed to export store requests');
        }
    };

    const handleExportPurchaseOrders = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallstorepoorderds2?colid=${global1.colid}&poType=Standard`);
            const rows = (response.data.data.poOrders || []).map(p => ({ ...p, id: p._id }));
            writeXlsx(rows, 'Purchase Orders', 'purchase_orders_export');
        } catch (error) {
            console.error(error);
            alert('Failed to export purchase orders');
        }
    };

    useEffect(() => {
        if (selectedVendor) {
            setFilteredItems(vendorItems.filter(vi => vi.vendorid === selectedVendor));
        } else {
            setFilteredItems([]);
        }
    }, [selectedVendor, vendorItems]);

    const [selectedItemDetails, setSelectedItemDetails] = useState(null);

    const handleItemSelect = (e) => {
        const vItemId = e.target.value;
        setSelectedItem(vItemId);

        const vItem = vendorItems.find(vi => vi._id === vItemId);
        if (vItem) {
            setSelectedItemDetails(vItem);
            const price = Number(vItem.price || 0);
            const discount = Number(vItem.discount || 0);
            const basePrice = price - (price * discount / 100);
            setNewItemPrice(basePrice.toFixed(2));
        } else {
            setSelectedItemDetails(null);
            setNewItemPrice('');
            setNewItemMake('');
            setNewItemDimension('');
        }
    };

    const addItemToPO = () => {
        if (!selectedItem || !newItemQty || !newItemPrice) {
            alert("Please select a vendor item, quantity, and price.");
            return;
        }
        if (!activeStoreRequestId) {
            alert("PO Creation must originate from a Purchase Requisition. Please select a PR.");
            return;
        }

        const pr = storeRequests.find(r => r._id === activeStoreRequestId);
        if (pr) {
            const maxAllowed = Number(pr.quantity || 0) - Number(pr.orderedQuantity || 0);
            if (Number(newItemQty) > maxAllowed) {
                alert(`Cannot exceed PR remaining quantity. Max allowed: ${maxAllowed}`);
                return;
            }
        }

        const vItem = vendorItems.find(vi => vi._id === selectedItem);
        const masterItem = allItems.find(i => i._id === vItem.itemid) || {};
        const qty = Number(newItemQty);
        const basePrice = Number(newItemPrice);

        let igst = Number(vItem.igst || 0);
        let sgst = Number(vItem.sgst || 0);
        let cgst = Number(vItem.cgst || 0);
        let totalTaxPercent = igst > 0 ? igst : (sgst + cgst);
        let taxAmountPerUnit = basePrice * (totalTaxPercent / 100);
        let unitPriceWithTax = basePrice + taxAmountPerUnit;
        let lineTotal = unitPriceWithTax * qty;

        setPoItems([...poItems, {
            id: Date.now(),
            itemid: masterItem._id,
            itemname: vItem.item,
            itemcode: masterItem.itemcode,
            itemtype: vItem.type || masterItem.itemtype,
            category: vItem.category,
            unit: vItem.unit,
            gst: totalTaxPercent,
            sgst: sgst,
            cgst: cgst,
            igst: igst,
            quantity: qty,
            price: basePrice,
            unitPriceWithTax: unitPriceWithTax,
            total: lineTotal,
            make: newItemMake,
            dimension: newItemDimension,
            storereqid: activeStoreRequestId,
            storeid: activeStoreRequestId ? (storeRequests.find(r => r._id === activeStoreRequestId)?.storeid || '') : '',
            storename: activeStoreRequestId ? (storeRequests.find(r => r._id === activeStoreRequestId)?.store || '') : '',
            departmentname: activeStoreRequestId ? (storeRequests.find(r => r._id === activeStoreRequestId)?.departmentname || '') : '',
            isNew: true
        }]);
        setActiveStoreRequestId(null);
        setSelectedItem('');
        setNewItemQty('');
        setNewItemPrice('');
        setNewItemMake('');
        setNewItemDimension('');
        setSelectedItemDetails(null);
    };

    const handleRemoveItem = async (id) => {
        const itemToRemove = poItems.find(i => i.id === id);
        if (!itemToRemove) return;
        if (itemToRemove.isNew === false) {
            try {
                await ep1.get(`/api/v2/deletestorepoitemsds2?id=${id}`);
            } catch (err) {
                console.error("Failed to delete item from DB", err);
                return alert(err.response?.data?.message || "Could not delete item from server.");
            }
        }
        setPoItems(poItems.filter(i => i.id !== id));
    };

    const handleDeletePO = async (po) => {
        if (global1.role !== 'Purchasepu') return;
        if (!window.confirm(`Are you sure you want to delete PO ${po.poid || po.name || ''}?`)) return;

        try {
            await ep1.get(`/api/v2/deletestorepoorderds2?id=${po._id}&role=${encodeURIComponent(global1.role)}`);
            alert('PO deleted successfully');
            fetchPOs(paginationModel.page + 1, paginationModel.pageSize);
        } catch (err) {
            console.error('Failed to delete PO', err);
            alert(err.response?.data?.message || 'Failed to delete PO');
        }
    };

    const handleEditPO = async (po) => {
        setIsEditMode(true);
        setEditingPOId(po._id);
        setEditingPOObj(po);
        setSelectedVendor(po.vendorid);

        try {
            const res = await ep1.get(`/api/v2/getallstorepoitemsds2?colid=${global1.colid}`);
            const allItemsValues = res.data.data.poItems || [];
            const myItems = allItemsValues.filter(i => i.poid === po.poid);

            setPoItems(myItems.map(i => ({
                ...i,
                id: i._id,
                total: i.total || (Number(i.quantity) * Number(i.price)),
                isNew: false
            })));

            setTabValue(3);
        } catch (error) {
            console.error("Error fetching PO items for edit", error);
        }
    };

    const handleRequestEdit = async (po) => {
        if (!window.confirm("Are you sure you want to request an edit? This will notify the Purchase Manager.")) return;
        try {
            await ep1.post(`/api/v2/updatestorepoorderds2?id=${po._id}`, {
                postatus: 'EditRequested'
            });
            alert("Edit request sent to Purchase Manager.");
            fetchPOs();
        } catch (e) {
            console.error(e);
            alert("Failed to request edit.");
        }
    };

    const handleApproveEditRequest = async (po) => {
        try {
            await ep1.post(`/api/v2/updatestorepoorderds2?id=${po._id}`, {
                postatus: 'Draft'
            });
            alert("Edit request approved. PO sent back to Draft.");
            fetchPOs();
        } catch (e) {
            console.error(e);
            alert("Failed to approve edit request.");
        }
    };

    const handleSubmitPO = async (po) => {
        if (!window.confirm("Submit this PO for approval? You will no longer be able to edit it unless changes are requested.")) return;
        try {
            await ep1.post(`/api/v2/updatestorepoorderds2?id=${po._id}`, {
                postatus: 'Submitted'
            });
            alert("PO Submitted successfully.");
            fetchPOs();
        } catch (e) {
            console.error(e);
            alert("Failed to submit PO.");
        }
    };

    const handleSavePO = async () => {
        if (!selectedVendor) {
            alert('Select Vendor to create a Draft PO.');
            return;
        }

        try {
            let currentPO = editingPOObj;
            let currentPOIdStr = currentPO?.poid;
            const vendorObj = vendors.find(v => v._id === selectedVendor);
            const totalAmount = poItems.reduce((sum, item) => sum + (Number(item.total || 0)), 0);

            if (!isEditMode) {
                const poDate = new Date();
                const poYYYY = poDate.getFullYear();
                const poMM = String(poDate.getMonth() + 1).padStart(2, '0');
                const poBase = `PO-${poYYYY}${poMM}`;
                let poSeq = 1;
                try {
                    const seqRes = await ep1.get(`/api/v2/getallstorepoorderds2?colid=${global1.colid}`);
                    const allPOs = seqRes.data.data.poOrders || seqRes.data.data.pos || [];
                    const matching = allPOs.filter(p => p.poid && p.poid.startsWith(poBase));
                    if (matching.length > 0) {
                        const maxSeq = Math.max(...matching.map(p => {
                            const parts = p.poid.split('-');
                            return parseInt(parts[parts.length - 1], 10) || 0;
                        }));
                        poSeq = maxSeq + 1;
                    }
                } catch (e) { console.error('Error fetching POs for sequence:', e); }
                const newPOId = `${poBase}-${String(poSeq).padStart(3, '0')}`;
                const poPayload = {
                    name: newPOId,
                    vendorid: selectedVendor,
                    vendor: vendorObj?.vendorname,
                    year: new Date().getFullYear().toString(),
                    poid: newPOId,
                    postatus: 'Draft',
                    colid: global1.colid,
                    user: global1.user,
                    price: totalAmount,
                    netprice: totalAmount,
                    returnamount: 0,
                    creatorName: global1.name || global1.user,
                    storeid: poItems.length > 0 ? poItems[0].storeid : '',
                    storename: poItems.length > 0 ? poItems[0].storename : '',
                    departmentname: poItems.length > 0 ? poItems[0].departmentname : ''
                };
                const poRes = await ep1.post('/api/v2/addstorepoorderds2', poPayload);
                currentPO = poRes.data.data;
                currentPOIdStr = currentPO.poid;
            } else {
                const poPayload = {
                    price: totalAmount,
                    netprice: totalAmount,
                };
                await ep1.post(`/api/v2/updatestorepoorderds2?id=${currentPO._id}`, poPayload);
            }

            for (const item of poItems) {
                if (isEditMode && !item.isNew) continue;
                await ep1.post('/api/v2/addstorepoitemsds2', {
                    name: `POI-${Date.now()}`,
                    poid: currentPOIdStr,
                    vendorid: selectedVendor,
                    vendor: vendorObj?.vendorname,
                    itemid: item.itemid,
                    itemname: item.itemname,
                    itemcode: item.itemcode,
                    itemtype: item.itemtype,
                    category: item.category,
                    unit: item.unit,
                    gst: item.gst,
                    sgst: item.sgst,
                    cgst: item.cgst,
                    igst: item.igst,
                    quantity: Number(item.quantity),
                    price: Number(item.price),
                    unitPriceWithTax: Number(item.unitPriceWithTax),
                    total: Number(item.total),
                    make: item.make,
                    dimension: item.dimension,
                    postatus: 'Pending',
                    year: new Date().getFullYear().toString(),
                    colid: global1.colid,
                    user: global1.user,
                    storereqid: item.storereqid,
                    storeid: item.storeid,
                    storename: item.storename,
                    departmentname: item.departmentname
                });
            }

            alert(isEditMode ? 'PO Updated Successfully' : 'PO Created Successfully');
            setPoItems([]);
            setSelectedVendor('');
            setIsEditMode(false);
            setEditingPOId(null);
            setEditingPOObj(null);
            setTabValue(4);
            fetchPOs();
        } catch (error) {
            console.error('Error saving PO:', error);
            alert('Failed to save PO');
        }
    };

    const handleDynamicVerify = async (poId) => {
        try {
            await ep1.post('/api/v2/verifyDynamicStep2', {
                id: poId,
                user_email: global1.user
            });
            alert('Step Verified Successfully');
            fetchPOs();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to verify step');
        }
    };

    const handleDynamicSendBack = async (poId) => {
        const remarks = prompt("Please provide a reason for sending this PO back:");
        if (remarks === null) return;
        try {
            await ep1.post('/api/v2/sendBackDynamicStep2', {
                id: poId,
                user_email: global1.user,
                remarks: remarks || "Sent back for revisions."
            });
            alert('PO Sent Back successfully.');
            fetchPOs();
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to send back');
        }
    };

    const handleViewPO = async (po) => {
        let poDataToView = { ...po };
        const vendRes = await ep1.get(`/api/v2/getallvendords2?colid=${global1.colid}`);
        const vendorsList = vendRes.data.data.vendors || vendRes.data.data || [];
        const vendorObj = vendorsList.find(v => v._id === po.vendorid) || po.vendor;
        setViewVendorData(vendorObj);

        setViewPOData(poDataToView);
        setOpenViewModal(true);
        setViewPOItems([]);
        setViewVendorSchedules([]);
        setViewBudgetSummary([]);
        setIsPoDetailsLoading(true);
        setIsAmendment(false);

        try {
            const poItemsRes = await ep1.get(`/api/v2/getallstorepoitemsds2?colid=${global1.colid}`);
            const allPoItems = poItemsRes.data.data.poItems || [];
            const myItems = allPoItems.filter(i => i.poid === po.poid);
            setViewPOItems(myItems);

            const vId = po.vendorid;
            if (vId) {
                if (po.vendorid) {
                    const vpsRes = await ep1.get(`/api/v2/getallvendorpayschds?colid=${global1.colid}&vendorid=${po.vendorid}`);
                    const scheduleData = vpsRes.data.data?.results || vpsRes.data.data || [];
                    setViewVendorSchedules(scheduleData);
                }
            }

            const budgetRequests = [];
            const summaryMap = new Map();

            myItems.forEach(item => {
                let category = item.category;
                if (!category) {
                    const masterMatch = allItems.find(mi => mi.itemname === item.itemname || mi._id === item.itemid || mi.itemcode === item.itemcode);
                    if (masterMatch) category = masterMatch.category;
                }

                const department = item.departmentname || po.departmentname || 'General';

                if (category && department) {
                    const key = `${category}-${department}`;
                    if (!summaryMap.has(key)) {
                        summaryMap.set(key, { category, department, available: 0 });
                        budgetRequests.push(
                            ep1.get(`/api/v2/getavailbudgetbycategoryds?colid=${global1.colid}&category=${encodeURIComponent(category)}&department=${encodeURIComponent(department)}`)
                                .then(res => {
                                    if (res.data.budgetInfo && res.data.budgetInfo.length > 0) {
                                        res.data.budgetInfo.forEach(info => {
                                            summaryMap.set(key, {
                                                category: info.category,
                                                department: info.department,
                                                available: info.availableAmount
                                            });
                                        });
                                    }
                                })
                                .catch(() => {
                                    summaryMap.set(key, { category, department, available: 'Err' });
                                })
                        );
                    }
                }
            });

            await Promise.all(budgetRequests);
            setViewBudgetSummary(Array.from(summaryMap.values()).filter(v => v.available !== undefined));

        } catch (error) {
            console.error("Error fetching PO details details", error);
        } finally {
            setIsPoDetailsLoading(false);
        }
    };

    const handlePrint = () => {
        const printContent = document.getElementById('printable-po-area');
        if (printContent) {
            const printWindow = window.open('', '', 'height=800,width=800');
            printWindow.document.write('<html><head><title>Print PO</title>');
            const styles = document.head.querySelectorAll('style, link[rel="stylesheet"]');
            styles.forEach(style => {
                printWindow.document.head.appendChild(style.cloneNode(true));
            });
            printWindow.document.write('</head><body >');
            printWindow.document.write(printContent.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            setTimeout(() => {
                printWindow.focus();
                printWindow.print();
            }, 500);
        }
    };

    const handlePreviewPR = (row) => {
        setPreviewPRData(row);
        setOpenPreviewModal(true);
    };

    const handleHoldPR = (row) => {
        setSelectedPRs([]);
        setHoldRejectAction('Hold');
        setHoldRejectRow(row);
        setHoldRejectReasonText('');
        setHoldRejectDialogOpen(true);
    };

    const handleRejectPR = (row) => {
        setSelectedPRs([]);
        setHoldRejectAction('Rejected');
        setHoldRejectRow(row);
        setHoldRejectReasonText('');
        setHoldRejectDialogOpen(true);
    };

    const handleHoldRejectConfirm = async () => {
        if (!holdRejectReasonText.trim()) return;
        try {
            const updatePayload = { reqstatus: holdRejectAction };
            if (holdRejectAction === 'Hold') {
                updatePayload.holdreason = holdRejectReasonText.trim();
            } else {
                updatePayload.rejectreason = holdRejectReasonText.trim();
            }
            const rowsToUpdate = holdRejectRow ? [holdRejectRow] : selectedPRs;
            for (const row of rowsToUpdate) {
                await ep1.post(`/api/v2/updatestorerequisationds2?id=${row._id}`, updatePayload);
            }
            alert(`${rowsToUpdate.length} PR(s) updated to ${holdRejectAction}`);
            setHoldRejectDialogOpen(false);
            setSelectedPRs([]);
            setHoldRejectRow(null);
            refreshPrTables();
        } catch (error) {
            console.error(error);
            alert("Failed to update status");
        }
    };

    const handlePrintSelectedPRs = () => {
        if (selectedPRs.length === 0) {
            alert('Please select at least one PR to print.');
            return;
        }
        const grouped = {};
        selectedPRs.forEach(pr => {
            const key = pr.prnumber || `NO_PR_${pr._id}`;
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(pr);
        });
        const printWindow = window.open('', '', 'height=800,width=800');
        printWindow.document.write('<html><head><title>Print Selected PRs</title>');
        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();
        const root = createRoot(printWindow.document.getElementById('print-root'));
        const prGroups = Object.entries(grouped);
        root.render(
            <>
                {prGroups.map(([prNumber, items], idx) => (
                    <div key={prNumber} style={idx > 0 ? { pageBreakBefore: 'always' } : {}}>
                        <PRTemplate2
                            requestData={items[0]}
                            items={items}
                            prNumber={prNumber.startsWith('NO_PR_') ? '---' : prNumber}
                            instituteName={instName}
                            instituteAddress={instAddress}
                            institutePhone={instPhone}
                            createdByName={items[0]?.name || items[0]?.creatorName || 'Unknown'}
                        />
                    </div>
                ))}
            </>
        );
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 1000);
    };

    const handleBulkHold = () => {
        if (selectedPRs.length === 0) return;
        setHoldRejectAction('Hold');
        setHoldRejectRow(null);
        setHoldRejectReasonText('');
        setHoldRejectDialogOpen(true);
    };

    const handleBulkReject = () => {
        if (selectedPRs.length === 0) return;
        setHoldRejectAction('Rejected');
        setHoldRejectRow(null);
        setHoldRejectReasonText('');
        setHoldRejectDialogOpen(true);
    };

    const handleResumePR = async (row) => {
        if (!window.confirm("Are you sure you want to Resume/Un-hold this PR?")) return;
        try {
            await ep1.post(`/api/v2/updatestorerequisationds2?id=${row._id}`, { reqstatus: 'Pending' });
            alert("PR Status updated to Pending.");
            refreshPrTables();
        } catch (error) {
            console.error(error);
            alert("Failed to update status");
        }
    };

    const [assignDialogOpen, setAssignDialogOpen] = useState(false);
    const [selectedReqForAssign, setSelectedReqForAssign] = useState(null);
    const [usersList, setUsersList] = useState([]);
    const [selectedOEUser, setSelectedOEUser] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await ep1.get(`/api/v2/getOEUsers2?colid=${global1.colid}`);
            if (res.data && res.data.data) {
                setUsersList(res.data.data);
            }
        } catch (error) { console.error("Error fetching users", error); }
    };

    const handleOpenAssignDialog = (req) => {
        setSelectedReqForAssign(req);
        setAssignDialogOpen(true);
        if (usersList.length === 0) fetchUsers();
    };

    const handleAssignConfirm = async () => {
        const rowsToAssign = selectedReqForAssign ? [selectedReqForAssign] : selectedPRs;
        if (!selectedOEUser || rowsToAssign.length === 0) return;
        const userObj = usersList.find(u => u.email === selectedOEUser);
        try {
            for (const row of rowsToAssign) {
                await ep1.post('/api/v2/addprassigneds2', {
                    name: global1.name,
                    user: global1.user,
                    colid: global1.colid,
                    prassigneemail: userObj.email,
                    prassignename: userObj.name,
                    storereqid: row._id,
                    storename: row.store || 'Main Store',
                    status: 'Assigned'
                });
            }
            alert(`${rowsToAssign.length} PR(s) assigned successfully`);
            setAssignDialogOpen(false);
            setSelectedReqForAssign(null);
            setSelectedPRs([]);
            setSelectedOEUser('');
            refreshPrTables();
        } catch (error) {
            console.error(error);
            alert("Failed to assign");
        }
    };

    const [poCreationMode, setPoCreationMode] = useState('NEW');

    const fetchAvailableBudget = async (category, department) => {
        if (!category) {
            setAvailableBudget(null);
            setBudgetCategory('');
            return;
        }
        try {
            const res = await ep1.get(`/api/v2/getavailbudgetbycategoryds?colid=${global1.colid}&category=${encodeURIComponent(category)}${department ? `&department=${encodeURIComponent(department)}` : ''}`);
            setAvailableBudget(res.data.data.availableAmount);
            setBudgetCategory(category);
        } catch (err) {
            console.error('Error fetching available budget:', err);
            setAvailableBudget(null);
            setBudgetCategory(category);
        }
    };

    const handleOpenAddToPOModal = async (reqRow) => {
        setOpenPOModal(true);
        setSelectedPRForPO(reqRow);
        setAvailableBudget(null);
        setBudgetCategory('');

        if (vendors.length === 0) fetchVendors();
        let localAllItems = allItems;
        if (localAllItems.length === 0) {
            try {
                const response = await ep1.get(`/api/v2/getallitemmasterds2?colid=${global1.colid}`);
                localAllItems = response.data.data.items || [];
                setAllItems(localAllItems);
            } catch (error) { console.error(error); }
        }
        if (vendorItems.length === 0) fetchVendorItems();

        let prCategory = reqRow.category;
        if (!prCategory && localAllItems.length > 0) {
            const mItem = localAllItems.find(i => i._id === reqRow.itemid || i.itemname === reqRow.itemname || i.item === reqRow.itemname);
            if (mItem) prCategory = mItem.category;
        }
        reqRow.computedCategory = prCategory;

        if (prCategory) {
            fetchAvailableBudget(prCategory, reqRow.departmentname);
        }

        try {
            const res = await ep1.get(`/api/v2/getallstorepoorderds2?colid=${global1.colid}`);
            const allPOsUnpaginated = res.data.data.poOrders || res.data.data.pos || [];
            setPoCreationMode('NEW');
            setPoModalVendor('');
            setMatchingDraftPOs(allPOsUnpaginated.filter(po => po.postatus === 'Draft'));
            setSelectedDraftPO('');
            setNewItemQty(Number(reqRow.quantity || 0) - Number(reqRow.orderedQuantity || 0));
            setSelectedItem('');
            setSelectedItemDetails(null);
            setNewItemPrice('');
            setNewItemMake('');
            setNewItemDimension('');
            setPurchaseOrders(allPOsUnpaginated.map(p => ({ ...p, id: p._id })));
        } catch (e) {
            console.error("Critical failure fetching draft POs for modal:", e);
        }
    };

    const handlePoModalVendorChange = (vendorId) => {
        setPoModalVendor(vendorId);
        resolveVendorItemMapping(vendorId);
    };

    const handlePoModalDraftSelection = (draftPoId) => {
        setSelectedDraftPO(draftPoId);
        const selectedDraft = purchaseOrders.find(po => po.poid === draftPoId);
        if (selectedDraft && selectedDraft.vendorid) {
            setPoModalVendor(selectedDraft.vendorid);
            resolveVendorItemMapping(selectedDraft.vendorid);
        } else {
            setPoModalVendor('');
            resolveVendorItemMapping('');
        }
    };

    const resolveVendorItemMapping = (vendorId) => {
        if (vendorId && selectedPRForPO) {
            const vendorItemsForVendor = vendorItems.filter(vi => vi.vendorid === vendorId);
            let vItem = vendorItemsForVendor.find(vi =>
                (vi.itemid && vi.itemid === selectedPRForPO.itemid) ||
                (vi.item && (vi.item === selectedPRForPO.itemname || vi.item === selectedPRForPO.name))
            );

            if (!vItem && allItems.length > 0) {
                const masterItem = allItems.find(i => i.itemcode === selectedPRForPO.itemcode || i.itemname === selectedPRForPO.itemname);
                if (masterItem) {
                    vItem = vendorItemsForVendor.find(vi => vi.itemid === masterItem._id);
                }
            }

            if (vItem) {
                setSelectedItem(vItem._id);
                setSelectedItemDetails(vItem);
                const price = Number(vItem.price || 0);
                const discount = Number(vItem.discount || 0);
                const basePrice = price - (price * discount / 100);
                setNewItemPrice(basePrice.toFixed(2));
            } else {
                setSelectedItem('');
                setSelectedItemDetails(null);
                setNewItemPrice('');
                setNewItemMake('');
                setNewItemDimension('');
            }
        } else {
            setSelectedItem('');
            setSelectedItemDetails(null);
            setNewItemPrice('');
            setNewItemMake('');
            setNewItemDimension('');
        }
    };

    const submitAddPRToPO = async () => {
        if (!poModalVendor || !selectedItem || !newItemQty || !newItemPrice || (poCreationMode === 'EXISTING' && !selectedDraftPO)) {
            return alert("Please select a vendor that supplies this item, and verify quantity/price/target PO.");
        }

        const pr = storeRequests.find(r => r._id === selectedPRForPO._id);
        if (pr) {
            const maxAllowed = Number(pr.quantity || 0) - Number(pr.orderedQuantity || 0);
            if (Number(newItemQty) > maxAllowed) {
                return alert(`Cannot exceed PR remaining quantity (${maxAllowed}).`);
            }
        }

        try {
            const vItem = vendorItems.find(vi => vi._id === selectedItem);
            const masterItem = allItems.find(i => i._id === vItem.itemid) || {};
            const vendorObj = vendors.find(v => v._id === poModalVendor);

            const qty = Number(newItemQty);
            const basePrice = Number(newItemPrice);
            let igst = Number(vItem.igst || 0);
            let sgst = Number(vItem.sgst || 0);
            let cgst = Number(vItem.cgst || 0);
            let totalTaxPercent = igst > 0 ? igst : (sgst + cgst);
            const taxAmountPerUnit = basePrice * (totalTaxPercent / 100);
            const unitPriceWithTax = basePrice + taxAmountPerUnit;
            const totalLineAmount = (basePrice * qty) + (taxAmountPerUnit * qty);

            let targetPOIdStr = selectedDraftPO;

            if (poCreationMode === 'NEW') {
                const poDate = new Date();
                const poYYYY = poDate.getFullYear();
                const poMM = String(poDate.getMonth() + 1).padStart(2, '0');
                const poBase = `PO-${poYYYY}${poMM}`;
                let poSeq = 1;
                try {
                    const seqRes = await ep1.get(`/api/v2/getallstorepoorderds2?colid=${global1.colid}`);
                    const allPOs = seqRes.data.data.poOrders || seqRes.data.data.pos || [];
                    const matching = allPOs.filter(p => p.poid && p.poid.startsWith(poBase));
                    if (matching.length > 0) {
                        const maxSeq = Math.max(...matching.map(p => {
                            const parts = p.poid.split('-');
                            return parseInt(parts[parts.length - 1], 10) || 0;
                        }));
                        poSeq = maxSeq + 1;
                    }
                } catch (e) { console.error('Error fetching POs for sequence:', e); }
                const newPOId = `${poBase}-${String(poSeq).padStart(3, '0')}`;
                const poPayload = {
                    name: newPOId,
                    vendorid: poModalVendor,
                    vendor: vendorObj?.vendorname,
                    year: new Date().getFullYear().toString(),
                    poid: newPOId,
                    postatus: 'Draft',
                    colid: global1.colid,
                    user: global1.user,
                    price: totalLineAmount,
                    netprice: totalLineAmount,
                    returnamount: 0,
                    creatorName: global1.name || global1.user,
                    storeid: selectedPRForPO.storeid,
                    storename: selectedPRForPO.store || 'Main Store',
                    departmentname: selectedPRForPO.departmentname || '',
                    deliveryType: 'Physical Delivery',
                    poType: 'Standard'
                };
                const poRes = await ep1.post('/api/v2/addstorepoorderds2', poPayload);
                targetPOIdStr = poRes.data.data.poid;
            } else {
                const existingPO = purchaseOrders.find(p => p.poid === selectedDraftPO);
                if (existingPO) {
                    const newTotal = (Number(existingPO.price) || 0) + totalLineAmount;
                    await ep1.post(`/api/v2/updatestorepoorderds2?id=${existingPO._id}`, {
                        price: newTotal,
                        netprice: newTotal
                    });
                }
            }

            await ep1.post('/api/v2/addstorepoitemsds2', {
                name: `POI-${Date.now()}`,
                poid: targetPOIdStr,
                vendorid: poModalVendor,
                vendor: vendorObj?.vendorname,
                itemid: masterItem._id,
                itemname: vItem.item,
                itemcode: masterItem.itemcode,
                itemtype: vItem.type || masterItem.itemtype,
                category: vItem.category,
                unit: vItem.unit,
                gst: totalTaxPercent,
                sgst: sgst,
                cgst: cgst,
                igst: igst,
                quantity: qty,
                price: basePrice,
                unitPriceWithTax: unitPriceWithTax,
                total: totalLineAmount,
                make: newItemMake,
                dimension: newItemDimension,
                postatus: 'Draft',
                year: new Date().getFullYear().toString(),
                colid: global1.colid,
                user: global1.user,
                storereqid: selectedPRForPO._id,
                departmentname: selectedPRForPO.departmentname || '',
                storeid: selectedPRForPO.storeid,
                storename: selectedPRForPO.store || 'Main Store'
            });

            alert('Added to PO Successfully. You can view/edit it in Manage POs -> Draft.');
            setOpenPOModal(false);
            setNewItemDimension('');
            refreshPrTables();
            fetchPOs();
        } catch (error) {
            console.error(error);
            alert('Failed to construct Draft PO flow: ' + (error.response?.data?.message || error.message));
        }
    };

    const generateColumns = (data, context) => {
        const fallbackKeysByContext = {
            storeRequests: ['store', 'storeid', 'reqdate', 'quantity', 'orderedQuantity', 'reqstatus', 'prnumber', 'itemname', 'itemcode', 'departmentname'],
            assignedRequests: ['assignedToName', 'store', 'storeid', 'reqdate', 'quantity', 'orderedQuantity', 'reqstatus', 'prnumber', 'itemname', 'itemcode', 'departmentname'],
            historyRequests: ['store', 'storeid', 'reqdate', 'quantity', 'orderedQuantity', 'reqstatus', 'prnumber', 'itemname', 'itemcode', 'departmentname'],
            purchaseOrders: ['poid', 'vendor', 'postatus', 'price', 'creatorName', 'updatedate'],
            poItems: ['itemname', 'itemcode', 'quantity', 'price', 'total', 'make', 'dimension']
        };
        const keys = data && data.length > 0 ? Object.keys(data[0]) : (fallbackKeysByContext[context] || []);
        if (keys.length === 0) return [];
        const cols = keys
            .filter(key => key !== '_id' && key !== 'colid' && key !== 'id' && key !== '__v'
                && key !== 'approvalLog' && key !== 'level' && key !== 'level1_status' && key !== 'level2_status')
            .map(key => {
                const colDef = {
                    field: key,
                    headerName: key.charAt(0).toUpperCase() + key.slice(1),
                    width: getColumnWidth(key),
                    minWidth: Math.min(getColumnWidth(key), 140),
                    headerAlign: 'center',
                    align: 'center',
                };
                if (key.toLowerCase().includes('date')) {
                    colDef.valueFormatter = (params) => {
                        return formatDateValue(params.value);
                    };
                }
                if (key === 'postatus' || key === 'reqstatus' || key.includes('status') || key === 'approvalStatus') {
                    colDef.renderCell = (params) => (
                        <Chip
                            label={params.value || 'Pending'}
                            color={
                                params.value === 'Approved' || params.value === 'Allotted' || params.value === 'Verified' || params.value === 'Completed' || params.value === 'Assigned' ? 'success' :
                                    params.value?.includes('Pending') ? 'warning' : 'default'
                            }
                            size="small"
                        />
                    );
                }
                return colDef;
            });

        if (context === 'assignedRequests') {
            const assignedFieldIndex = cols.findIndex(col => col.field === 'assignedToName' || col.field === 'assignedTo');
            if (assignedFieldIndex >= 0) cols.splice(assignedFieldIndex, 1);

            cols.unshift({
                field: 'assignedToName',
                headerName: 'Assigned To',
                width: 240,
                minWidth: 220,
                headerAlign: 'center',
                align: 'center',
                renderCell: (params) => params.row.assignedToName || params.row.assignedTo || 'N/A'
            });
        }

        if (context === 'storeRequests' || context === 'assignedRequests') {
            cols.push({
                field: 'actions',
                headerName: 'Actions',
                width: 680,
                minWidth: 640,
                headerAlign: 'center',
                align: 'center',
                renderCell: (params) => {
                    const isManager = currentRole === 'Purchasepu' || currentRole === 'Admin' || currentRole === "All" || currentRole === 'Purchase';
                    const isAssigned = params.row.reqstatus === 'Assigned';
                    const isCompleted = params.row.reqstatus === 'Completed';
                    const isRejected = params.row.reqstatus === 'Rejected';
                    const isHold = params.row.reqstatus === 'Hold';
                    const canAssign = isManager && !isCompleted && !isRejected && !isHold;
                    const canAddToPO = !isCompleted && !isRejected && !isHold && (isAssigned || isManager);

                    return (
                        <Box display="flex" gap={1} alignItems="center">
                            <Button variant="contained" color="info" size="small" onClick={() => handlePreviewPR(params.row)}>
                                Preview
                            </Button>
                            {canAssign && (
                                <Button variant="contained" size="small" onClick={() => handleOpenAssignDialog(params.row)}>
                                    {isAssigned ? 'Reassign' : 'Assign'}
                                </Button>
                            )}
                            {canAddToPO && (
                                <>
                                    <Button variant="outlined" color="primary" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => handleOpenAddToPOModal(params.row)}>
                                        Add to PO
                                    </Button>
                                    <Button variant="outlined" color="secondary" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => handleOpenAddToPOModal(params.row)}>
                                        Open POs
                                    </Button>
                                </>
                            )}
                            {!['Completed', 'Rejected', 'Hold', 'Delivered'].includes(params.row.reqstatus) && (
                                <>
                                    <Button variant="contained" color="warning" size="small" onClick={() => handleHoldPR(params.row)}>
                                        Hold
                                    </Button>
                                    <Button variant="contained" color="error" size="small" onClick={() => handleRejectPR(params.row)}>
                                        Reject
                                    </Button>
                                </>
                            )}
                            {(params.row.reqstatus === 'Hold' || params.row.reqstatus === 'Rejected') && (
                                <Button variant="contained" color="success" size="small" onClick={() => handleResumePR(params.row)}>
                                    Resume
                                </Button>
                            )}
                        </Box>
                    );
                }
            });
        }
        if (context === 'poItems') {
            cols.push({
                field: 'actions',
                headerName: 'Actions',
                width: 180,
                minWidth: 170,
                headerAlign: 'center',
                align: 'center',
                renderCell: (params) => {
                    const status = params.row.postatus || (editingPOObj?.postatus);
                    const canRemove = params.row.isNew !== false || status === 'Draft';
                    return canRemove ? (
                        <Button color="error" size="small" onClick={() => handleRemoveItem(params.row.id)}>Remove</Button>
                    ) : null;
                }
            });
        }
        if (context === 'purchaseOrders') {
            cols.push({
                field: 'actions',
                headerName: 'Approval',
                width: 520,
                minWidth: 480,
                headerAlign: 'center',
                align: 'center',
                renderCell: (params) => {
                    const po = params.row;
                    const currentStep = po.currentStep || 1;
                    const status = po.postatus;
                    const stepConfig = approvalConfig.find(s => s.stepNumber === currentStep);
                    const canApprove = stepConfig && stepConfig.approverEmail === global1.user && status !== 'Approved' && status !== 'Draft' && status !== 'EditRequested';
                    let infoText = "";
                    if (status === 'Draft') infoText = "Draft Mode";
                    else if (status === 'Approved') infoText = "Fully Approved";
                    else if (stepConfig) infoText = `Waiting for: ${stepConfig.approverEmail}`;
                    else infoText = "No Approval Step Configured";

                    return (
                        <Box display="flex" flexDirection="column" gap={1}>
                            <Typography variant="caption" color="textSecondary">
                                {infoText}
                            </Typography>
                            <Box display="flex" gap={1}>
                                <Button variant="contained" color="secondary" size="small" onClick={() => handleViewPO(po)}>View / Print</Button>
                                {global1.role === 'Purchasepu' && (
                                    <Button variant="outlined" color="error" size="small" onClick={() => handleDeletePO(po)}>Delete PO</Button>
                                )}
                                {status === 'Draft' && (
                                    <>
                                        <Button variant="contained" color="primary" size="small" onClick={() => handleEditPO(po)}>Edit Draft</Button>
                                        <Button variant="contained" color="success" size="small" onClick={() => handleSubmitPO(po)}>Submit</Button>
                                    </>
                                )}
                                {status === 'Submitted' && (currentRole === 'PE' || currentRole === 'SPE') && (
                                    <Button variant="outlined" color="warning" size="small" onClick={() => handleRequestEdit(po)}>Request Edit</Button>
                                )}
                                {status === 'EditRequested' && currentRole !== 'PE' && currentRole !== 'SPE' && (
                                    <Button variant="contained" color="info" size="small" onClick={() => handleApproveEditRequest(po)}>Approve Edit</Button>
                                )}
                                {status !== 'Draft' && status !== 'Approved' && status !== 'EditRequested' && currentRole !== 'PE' && currentRole !== 'SPE' && (
                                    <Button variant="contained" color="warning" size="small" onClick={() => handleEditPO(po)}>Manager Edit</Button>
                                )}
                                {canApprove && (
                                    <>
                                        <Button variant="contained" color="primary" size="small" onClick={() => handleDynamicVerify(po._id)}>Verify Step {currentStep}</Button>
                                        {currentStep > 1 && (
                                            <Button variant="contained" color="error" size="small" onClick={() => handleDynamicSendBack(po._id)}>Send Back</Button>
                                        )}
                                    </>
                                )}
                            </Box>
                        </Box>
                    );
                }
            });
        }
        if (context === 'historyRequests') {
            cols.push({
                field: 'actions',
                headerName: 'Actions',
                width: 180,
                minWidth: 170,
                headerAlign: 'center',
                align: 'center',
                renderCell: (params) => (
                    <Button variant="contained" color="info" size="small" onClick={() => handlePreviewPR(params.row)}>Preview</Button>
                )
            });
        }
        return cols;
    };

    return (
        <Box p={3} sx={{ height: '85vh', width: '100%' }}>
            <Typography variant="h4" gutterBottom>Purchase Cell Dashboard</Typography>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }} variant="scrollable" scrollButtons="auto">
                <Tab label="Store Requests" />
                <Tab label="PR Assigned" />
                <Tab label="PR Pending" />
                <Tab label={isEditMode ? "Edit PO" : "Create Empty Draft PO"} />
                <Tab label="Manage POs" />
                {(global1.role === 'Purchase' || global1.role === 'Admin' || global1.role === 'Purchasepu') && <Tab label="Imprest Approval" />}
                <Tab label="PR Status & History" />
            </Tabs>

            {tabValue === 0 && (
                <Box>
                    <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <TextField
                            size="small"
                            label="Search Store Requests"
                            value={storeRequestSearch}
                            onChange={(e) => {
                                setStoreRequestSearch(e.target.value);
                                setSelectedPRs([]);
                                setPaginationModel(prev => ({ ...prev, page: 0 }));
                            }}
                            sx={{ minWidth: 280 }}
                        />
                        <Button variant="contained" color="primary" disabled={selectedPRs.length === 0} onClick={() => handleOpenAssignDialog(null)}>
                            Bulk Assign ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="warning" disabled={selectedPRs.length === 0} onClick={handleBulkHold}>
                            Bulk Hold ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="error" disabled={selectedPRs.length === 0} onClick={handleBulkReject}>
                            Bulk Reject ({selectedPRs.length})
                        </Button>
                        <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExportStoreRequests}>
                            Export
                        </Button>
                        <Button variant="contained" color="secondary" disabled={selectedPRs.length === 0} onClick={handlePrintSelectedPRs}>
                            🖨️ Print Selected ({selectedPRs.length})
                        </Button>
                    </Box>
                    <Paper sx={{ height: 600, width: '100%', overflow: 'hidden' }}>
                        <DataGrid
                            rows={storeRequests}
                            columns={generateColumns(storeRequests, 'storeRequests')}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={paginationModel}
                            onPaginationModelChange={setPaginationModel}
                            paginationMode="server"
                            rowCount={rowCount}
                            loading={loading}
                            disableSelectionOnClick
                            checkboxSelection
                            onRowSelectionModelChange={(newSelection) => {
                                const selectedData = newSelection.map(id => storeRequests.find(row => row.id === id)).filter(Boolean);
                                setSelectedPRs(selectedData);
                            }}
                            rowSelectionModel={selectedPRs.map(pr => pr.id)}
                            sx={wideDataGridSx}
                        />
                    </Paper>
                </Box>
            )}

            {tabValue === 1 && (
                <Box>
                    <Typography variant="h6" gutterBottom>PR Assigned</Typography>
                    <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Button variant="contained" color="primary" disabled={selectedPRs.length === 0} onClick={() => handleOpenAssignDialog(null)}>
                            Bulk Re-Assign ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="secondary" disabled={selectedPRs.length === 0} onClick={handlePrintSelectedPRs}>
                            Bulk PR Print ({selectedPRs.length})
                        </Button>
                    </Box>
                    <Paper sx={{ height: 600, width: '100%', overflow: 'hidden' }}>
                        <DataGrid
                            rows={prAssignedRequests}
                            columns={generateColumns(prAssignedRequests, 'assignedRequests')}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={prAssignedPaginationModel}
                            onPaginationModelChange={setPrAssignedPaginationModel}
                            paginationMode="server"
                            rowCount={prAssignedRowCount}
                            loading={prAssignedLoading}
                            disableSelectionOnClick
                            checkboxSelection
                            onRowSelectionModelChange={(newSelection) => {
                                const selectedData = newSelection.map(id => prAssignedRequests.find(row => row.id === id)).filter(Boolean);
                                setSelectedPRs(selectedData);
                            }}
                            rowSelectionModel={selectedPRs.map(pr => pr.id)}
                            sx={wideDataGridSx}
                        />
                    </Paper>
                </Box>
            )}

            {tabValue === 2 && (
                <Box>
                    <Typography variant="h6" gutterBottom>PR Pending</Typography>
                    <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Button variant="contained" color="primary" disabled={selectedPRs.length === 0} onClick={() => handleOpenAssignDialog(null)}>
                            Bulk Assign ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="warning" disabled={selectedPRs.length === 0} onClick={handleBulkHold}>
                            Bulk Hold ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="error" disabled={selectedPRs.length === 0} onClick={handleBulkReject}>
                            Bulk Reject ({selectedPRs.length})
                        </Button>
                        <Button variant="contained" color="secondary" disabled={selectedPRs.length === 0} onClick={handlePrintSelectedPRs}>
                            Print Selected ({selectedPRs.length})
                        </Button>
                    </Box>
                    <Paper sx={{ height: 600, width: '100%', overflow: 'hidden' }}>
                        <DataGrid
                            rows={prPendingRequests}
                            columns={generateColumns(prPendingRequests, 'storeRequests')}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={prPendingPaginationModel}
                            onPaginationModelChange={setPrPendingPaginationModel}
                            paginationMode="server"
                            rowCount={prPendingRowCount}
                            loading={prPendingLoading}
                            disableSelectionOnClick
                            checkboxSelection
                            onRowSelectionModelChange={(newSelection) => {
                                const selectedData = newSelection.map(id => prPendingRequests.find(row => row.id === id)).filter(Boolean);
                                setSelectedPRs(selectedData);
                            }}
                            rowSelectionModel={selectedPRs.map(pr => pr.id)}
                            sx={wideDataGridSx}
                        />
                    </Paper>
                </Box>
            )}

            {tabValue === 3 && (
                <Box>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth>
                                <Autocomplete
                                    options={vendors}
                                    getOptionLabel={(option) => option.vendorname || ""}
                                    value={vendors.find(v => v._id === selectedVendor) || null}
                                    onChange={(event, newValue) => setSelectedVendor(newValue ? newValue._id : '')}
                                    disabled={isEditMode}
                                    renderInput={(params) => <TextField {...params} label="Select Vendor" />}
                                />
                            </FormControl>
                        </Grid>
                    </Grid>

                    <Paper sx={{ p: 2, mb: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>PO Items</Typography>
                        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                            <Grid item xs={12} md={3}>
                                <FormControl fullWidth size="small">
                                    <Autocomplete
                                        options={storeRequests.filter(r => r.reqstatus !== 'Completed')}
                                        getOptionLabel={(option) => `${option.itemname || 'Unknown'} (PR: ${option.prnumber || option.name})`}
                                        value={storeRequests.find(r => r._id === activeStoreRequestId) || null}
                                        onChange={(event, newValue) => {
                                            setActiveStoreRequestId(newValue ? newValue._id : null);
                                            if (newValue && selectedVendor) {
                                                let vItem = filteredItems.find(vi =>
                                                    (vi.itemid && vi.itemid === newValue.itemid) ||
                                                    (vi.item && (vi.item === newValue.itemname || vi.item === newValue.name))
                                                );
                                                if (!vItem && allItems.length > 0) {
                                                    const masterItem = allItems.find(i => i.itemcode === newValue.itemcode || i.itemname === newValue.itemname);
                                                    if (masterItem) vItem = filteredItems.find(vi => vi.itemid === masterItem._id);
                                                }
                                                if (vItem) {
                                                    setSelectedItem(vItem._id);
                                                    setSelectedItemDetails(vItem);
                                                    const price = Number(vItem.price || 0);
                                                    const discount = Number(vItem.discount || 0);
                                                    const basePrice = price - (price * discount / 100);
                                                    setNewItemPrice(basePrice.toFixed(2));
                                                } else {
                                                    alert("Selected vendor does not supply this PR item.");
                                                    setSelectedItem('');
                                                    setNewItemPrice('');
                                                }
                                                setNewItemQty(Number(newValue.quantity || 0) - Number(newValue.orderedQuantity || 0));
                                            } else {
                                                setSelectedItem('');
                                                setNewItemQty('');
                                                setNewItemPrice('');
                                            }
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Select PR (Mandatory)" size="small" />}
                                    />
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <FormControl fullWidth size="small">
                                    <Autocomplete
                                        options={filteredItems}
                                        getOptionLabel={(option) => `${option.item} (Price: ${option.price})`}
                                        value={filteredItems.find(vi => vi._id === selectedItem) || null}
                                        onChange={(event, newValue) => {
                                            const vItemId = newValue ? newValue._id : '';
                                            setSelectedItem(vItemId);
                                            if (newValue) {
                                                setSelectedItemDetails(newValue);
                                                const price = Number(newValue.price || 0);
                                                const discount = Number(newValue.discount || 0);
                                                const basePrice = price - (price * discount / 100);
                                                setNewItemPrice(basePrice.toFixed(2));
                                            } else {
                                                setSelectedItemDetails(null);
                                                setNewItemPrice('');
                                                setNewItemMake('');
                                                setNewItemDimension('');
                                            }
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Select Item" size="small" />}
                                    />
                                </FormControl>
                            </Grid>
                            <Grid item xs={6} md={2}>
                                <TextField label="Qty" type="number" size="small" fullWidth value={newItemQty} onChange={(e) => setNewItemQty(e.target.value)} />
                            </Grid>
                            <Grid item xs={6} sm={2}>
                                <TextField label="Price" type="number" size="small" fullWidth value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} />
                            </Grid>
                            <Grid item xs={6} sm={2}>
                                <TextField label="Make/Size" size="small" fullWidth value={newItemMake} onChange={(e) => setNewItemMake(e.target.value)} />
                            </Grid>
                            <Grid item xs={6} sm={2}>
                                <TextField label="Dimension" size="small" fullWidth value={newItemDimension} onChange={(e) => setNewItemDimension(e.target.value)} />
                            </Grid>
                            <Grid item xs={12} sm={2}>
                                <Button variant="outlined" onClick={addItemToPO} disabled={!selectedItem} fullWidth>Add Item</Button>
                            </Grid>
                        </Grid>
                        <div style={{ height: 300, width: '100%' }}>
                            <DataGrid
                                rows={poItems}
                                columns={generateColumns(poItems, 'poItems')}
                                pageSize={5}
                                rowsPerPageOptions={[5]}
                                disableSelectionOnClick
                                sx={wideDataGridSx}
                            />
                        </div>
                    </Paper>
                    <Button variant="contained" color="primary" onClick={handleSavePO}>
                        {isEditMode ? 'Update Purchase Order' : 'Generate Purchase Order'}
                    </Button>
                    {isEditMode && <Button variant="text" onClick={() => { setIsEditMode(false); setPoItems([]); setTabValue(4); }}>Cancel Edit</Button>}
                </Box>
            )}

            {tabValue === 4 && (
                <Box>
                    <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExportPurchaseOrders}>
                            Export
                        </Button>
                    </Box>
                    <Paper sx={{ height: 600, width: '100%', overflow: 'hidden' }}>
                        <DataGrid
                            rows={purchaseOrders}
                            columns={generateColumns(purchaseOrders, 'purchaseOrders')}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={paginationModel}
                            onPaginationModelChange={setPaginationModel}
                            paginationMode="server"
                            rowCount={rowCount}
                            loading={loading}
                            disableSelectionOnClick
                            sx={wideDataGridSx}
                        />
                    </Paper>
                </Box>
            )}

            {tabValue === 5 && <ImprestManagerds2 />}

            {tabValue === 6 && (
                <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6">PR Status & History</Typography>
                        <FormControl sx={{ minWidth: 200 }}>
                            <InputLabel>Filter by Status</InputLabel>
                            <Select value={historyTabStatus} label="Filter by Status" onChange={(e) => setHistoryTabStatus(e.target.value)} size="small">
                                <MenuItem value="All">All</MenuItem>
                                <MenuItem value="Approved">Approved</MenuItem>
                                <MenuItem value="Assigned">Assigned</MenuItem>
                                <MenuItem value="Hold">Hold</MenuItem>
                                <MenuItem value="Rejected">Rejected</MenuItem>
                                <MenuItem value="Completed">Completed</MenuItem>
                                <MenuItem value="Delivered">Delivered</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                    <Paper sx={{ height: 600, width: '100%', overflow: 'hidden' }}>
                        <DataGrid
                            rows={historyRequests}
                            columns={generateColumns(historyRequests, 'historyRequests')}
                            pageSizeOptions={[10, 25, 50, 100]}
                            paginationModel={historyPaginationModel}
                            onPaginationModelChange={setHistoryPaginationModel}
                            paginationMode="server"
                            rowCount={historyRowCount}
                            loading={historyLoading}
                            disableSelectionOnClick
                            sx={wideDataGridSx}
                        />
                    </Paper>
                </Box>
            )}

            {/* View PO Modal */}
            <Dialog open={openViewModal} onClose={() => setOpenViewModal(false)} maxWidth="lg" fullWidth>
                <DialogTitle>
                    PO View
                    <Box display="inline-block" ml={2}>
                        <Button variant="contained" onClick={handlePrint}>Print / Save PDF</Button>
                        <Button onClick={() => setOpenViewModal(false)} sx={{ ml: 1 }}>Close</Button>
                    </Box>
                </DialogTitle>
                <DialogContent dividers sx={{ p: 0, backgroundColor: '#f5f5f5' }}>
                    <Box sx={{ p: 2, '@media print': { display: 'none' } }}>
                        <Paper sx={{ p: 2, mb: 2, border: '1px dashed grey' }}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>Select Print Configuration</Typography>
                            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                <InputLabel>Select Configuration</InputLabel>
                                <Select
                                    value={selectedPoConfigId}
                                    label="Select Configuration"
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedPoConfigId(val);
                                        if (val) {
                                            const cfg = poPrintConfigs.find(c => c._id === val);
                                            if (cfg) {
                                                setInstName(cfg.institutionname || '');
                                                setInstAddress(cfg.address || '');
                                                setInstPhone(cfg.phone || '');
                                                setInstShortName(cfg.shortname || '');
                                            }
                                        } else {
                                            setInstName(''); setInstAddress(''); setInstPhone(''); setInstShortName('');
                                        }
                                    }}
                                >
                                    <MenuItem value=""><em>None / Manual</em></MenuItem>
                                    {poPrintConfigs.map(c => (
                                        <MenuItem key={c._id} value={c._id}>{c.configname}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>Or Customize Manually</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}><TextField fullWidth label="Institution Name" value={instName} onChange={(e) => setInstName(e.target.value)} size="small" /></Grid>
                                <Grid item xs={12} sm={6}><TextField fullWidth label="Address" value={instAddress} onChange={(e) => setInstAddress(e.target.value)} size="small" /></Grid>
                                <Grid item xs={4} sm={3}><TextField fullWidth label="Phone" value={instPhone} onChange={(e) => setInstPhone(e.target.value)} size="small" /></Grid>
                                <Grid item xs={4} sm={3}><TextField fullWidth label="Short Name" value={instShortName} onChange={(e) => setInstShortName(e.target.value)} size="small" /></Grid>
                                <Grid item xs={4} sm={6}><TextField fullWidth label="Global Make" value={globalMake} onChange={(e) => setGlobalMake(e.target.value)} size="small" helperText="Overrides item make in print" /></Grid>
                                <Grid item xs={12}>
                                    <FormControlLabel control={<Switch checked={isAmendment} onChange={(e) => setIsAmendment(e.target.checked)} />} label="Print as Amendment" />
                                </Grid>
                            </Grid>
                        </Paper>
                    </Box>
                    {isPoDetailsLoading ? (
                        <Box display="flex" justifyContent="center" p={3}>
                            <CircularProgress size={24} />
                            <Typography sx={{ ml: 2 }}>Loading Financial Details...</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mb: 3, p: 2 }}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 2, bgcolor: '#f8f9fa', border: '1px solid #dee2e6' }}>
                                    <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>Budget Analysis (By Category & Dept)</Typography>
                                    {viewBudgetSummary.length > 0 ? viewBudgetSummary.map((b, i) => (
                                        <Box key={i} display="flex" justifyContent="space-between" sx={{ mb: 0.5 }}>
                                            <Typography variant="caption">{b.category} / {b.department}</Typography>
                                            <Typography variant="caption" sx={{ fontWeight: 'bold', color: (Number(b.available) || 0) > 0 ? 'success.main' : 'error.main' }}>
                                                Avail: {typeof b.available === 'number' ? `₹${b.available.toLocaleString('en-IN')}` : b.available}
                                            </Typography>
                                        </Box>
                                    )) : <Typography variant="caption">No budget data available</Typography>}
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 2, bgcolor: '#f8f9fa', border: '1px solid #dee2e6' }}>
                                    <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>Vendor Payment Schedule</Typography>
                                    {viewVendorSchedules.length > 0 ? viewVendorSchedules.map((s, i) => (
                                        <Box key={i} sx={{ borderBottom: i < viewVendorSchedules.length - 1 ? '1px solid #e9ecef' : 'none', py: 0.5 }}>
                                            <Typography variant="caption" display="block"><b>Mode:</b> {s.paymenttype} | <b>Advance:</b> {s.isadvance}</Typography>
                                            <Typography variant="caption" color="textSecondary">{s.paymentdesc}</Typography>
                                        </Box>
                                    )) : <Typography variant="caption">No payment schedule defined</Typography>}
                                </Paper>
                            </Grid>
                        </Grid>
                    )}
                    <Box sx={{ px: 2 }} id="printable-po-area">
                        <POInvoiceTemplate2
                            poData={viewPOData}
                            poItems={viewPOItems}
                            vendorData={viewVendorData}
                            instName={instName}
                            instAddress={instAddress}
                            instPhone={instPhone}
                            instShortName={instShortName}
                            globalMake={globalMake}
                            isAmendment={isAmendment}
                            notes={poConfig.notes}
                            terms={poConfig.terms}
                        />
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Assignment Dialog */}
            <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)}>
                <DialogTitle>Assign Request</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        {selectedReqForAssign ? (
                            <>Assigning Request: <b>{selectedReqForAssign.itemname}</b> (Qty: {selectedReqForAssign.quantity})</>
                        ) : (
                            <>Assigning <b>{selectedPRs.length}</b> selected PR(s)</>
                        )}
                    </Typography>
                    <Autocomplete
                        options={usersList}
                        getOptionLabel={(option) => `${option.name} (${option.email})`}
                        value={usersList.find(u => u.email === selectedOEUser) || null}
                        onChange={(event, newValue) => setSelectedOEUser(newValue ? newValue.email : '')}
                        renderInput={(params) => <TextField {...params} label="Select Officer Executive" />}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleAssignConfirm}>Confirm Assignment</Button>
                </DialogActions>
            </Dialog>

            {/* Add to Draft PO Modal */}
            <Dialog open={openPOModal} onClose={() => setOpenPOModal(false)} maxWidth="md" fullWidth>
                <DialogTitle>Add to PO / Open PO</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle1" gutterBottom sx={{ borderLeft: '4px solid #1976d2', pl: 1 }}>
                            <strong>Processing PR:</strong> {selectedPRForPO?.itemname} (Max Quantity: {Number(selectedPRForPO?.quantity || 0) - Number(selectedPRForPO?.orderedQuantity || 0)})
                        </Typography>
                        <Box sx={{ mb: 3, mt: 2 }}>
                            <Button variant={poCreationMode === 'NEW' ? 'contained' : 'outlined'} onClick={() => { setPoCreationMode('NEW'); setPoModalVendor(''); setSelectedDraftPO(''); }} sx={{ mr: 2 }}>Create New</Button>
                            <Button variant={poCreationMode === 'EXISTING' ? 'contained' : 'outlined'} onClick={() => { setPoCreationMode('EXISTING'); setPoModalVendor(''); setSelectedDraftPO(''); }}>Add to Existing</Button>
                        </Box>
                        <Grid container spacing={3} sx={{ mt: 1 }}>
                            {poCreationMode === 'NEW' && (
                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        options={vendors}
                                        getOptionLabel={(option) => option.vendorname || ""}
                                        value={vendors.find(v => v._id === poModalVendor) || null}
                                        onChange={(event, newValue) => handlePoModalVendorChange(newValue ? newValue._id : '')}
                                        renderInput={(params) => <TextField {...params} label="Select Vendor" />}
                                    />
                                </Grid>
                            )}
                            {poCreationMode === 'EXISTING' && (
                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        options={matchingDraftPOs}
                                        getOptionLabel={(option) => `${option.poid} - ${option.vendor || 'Unknown'} (${option.price || 0} INR)`}
                                        value={matchingDraftPOs.find(p => p.poid === selectedDraftPO) || null}
                                        onChange={(event, newValue) => handlePoModalDraftSelection(newValue ? newValue.poid : '')}
                                        renderInput={(params) => <TextField {...params} label="Select Open Draft PO" />}
                                    />
                                </Grid>
                            )}
                            {selectedItem ? (
                                <>
                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            label="Qty to Order" type="number" fullWidth value={newItemQty}
                                            onChange={(e) => {
                                                const val = Number(e.target.value);
                                                const maxQty = Number(selectedPRForPO?.quantity || 0) - Number(selectedPRForPO?.orderedQuantity || 0);
                                                setNewItemQty(val > maxQty ? maxQty : val);
                                            }}
                                            helperText={`Max: ${Number(selectedPRForPO?.quantity || 0) - Number(selectedPRForPO?.orderedQuantity || 0)}`}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField label="Unit Price" type="number" fullWidth value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField label="Make/Size" fullWidth value={newItemMake} onChange={(e) => setNewItemMake(e.target.value)} />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField label="Dimension" fullWidth value={newItemDimension} onChange={(e) => setNewItemDimension(e.target.value)} />
                                    </Grid>
                                </>
                            ) : poModalVendor ? (
                                <Grid item xs={12}>
                                    <Typography color="error" variant="body2">⚠️ This vendor does not supply the master item ({selectedPRForPO?.itemname}) as specified in the PR. Please map it or select a different Vendor/PO.</Typography>
                                </Grid>
                            ) : null}
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPOModal(false)}>Cancel</Button>
                    <Button variant="contained" disabled={!selectedItem || (!poModalVendor) || (poCreationMode === 'EXISTING' && !selectedDraftPO)} onClick={submitAddPRToPO}>
                        Submit / Save to Draft
                    </Button>
                </DialogActions>
            </Dialog>
            {/* PR Preview Modal */}
            <Dialog open={openPreviewModal} onClose={() => setOpenPreviewModal(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>PR Preview</span>
                    <Button variant="contained" color="secondary" onClick={() => {
                        const printWindow = window.open('', '', 'height=800,width=800');
                        printWindow.document.write('<html><head><title>Print PR</title>');
                        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
                        printWindow.document.close();
                        const root = createRoot(printWindow.document.getElementById('print-root'));
                        root.render(
                            <PRTemplate2
                                requestData={previewPRData}
                                prNumber={previewPRData?.prnumber}
                                instituteName={instName}
                                instituteAddress={instAddress}
                                institutePhone={instPhone}
                                createdByName={previewPRData?.name || previewPRData?.creatorName || 'Unknown'}
                            />
                        );
                        setTimeout(() => {
                            printWindow.focus();
                            printWindow.print();
                        }, 1000);
                    }}>
                        Print
                    </Button>
                </DialogTitle>
                <DialogContent dividers>
                    <PRTemplate2
                        requestData={previewPRData}
                        prNumber={previewPRData?.prnumber}
                        instituteName={instName}
                        instituteAddress={instAddress}
                        institutePhone={instPhone}
                        createdByName={previewPRData?.name || previewPRData?.creatorName || 'Unknown'}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPreviewModal(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Hold/Reject Reason Dialog */}
            <Dialog open={holdRejectDialogOpen} onClose={() => setHoldRejectDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {holdRejectAction === 'Hold' ? 'Reason for Hold' : 'Reason for Rejection'}
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        {selectedPRs.length > 1
                            ? `Applying to ${selectedPRs.length} selected PR(s)`
                            : <>PR Item: <strong>{holdRejectRow?.itemname}</strong> (Qty: {holdRejectRow?.quantity})</>}
                    </Typography>
                    <TextField
                        autoFocus
                        label={holdRejectAction === 'Hold' ? 'Reason for Hold' : 'Reason for Rejection'}
                        fullWidth
                        multiline
                        rows={3}
                        value={holdRejectReasonText}
                        onChange={(e) => setHoldRejectReasonText(e.target.value)}
                        placeholder={holdRejectAction === 'Hold' ? 'Enter reason for putting this PR on hold...' : 'Enter reason for rejecting this PR...'}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setHoldRejectDialogOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={holdRejectAction === 'Hold' ? 'warning' : 'error'}
                        onClick={handleHoldRejectConfirm}
                        disabled={!holdRejectReasonText.trim()}
                    >
                        Confirm {holdRejectAction}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PurchaseOrderDashboardds2;
