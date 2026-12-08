
import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    FormControl, InputLabel, Select, MenuItem, Autocomplete,
    CircularProgress, Backdrop,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { DataGrid } from '@mui/x-data-grid';
import ep1 from '../api/ep1';
import global1 from './global1';

import PRTemplate2 from './PRTemplate2';
import GRNTemplate2 from './GRNTemplate2';
import GatePassTemplate2 from './GatePassTemplate2';
import POInvoiceTemplate2 from './POInvoiceTemplate2';
import FacultyRequisitionPrintTemplate from './FacultyRequisitionPrintTemplate';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';

const StoreManagerDashboardds2 = () => {
    const [tabValue, setTabValue] = useState(0);
    const [requests, setRequests] = useState([]);
    const [inventory, setInventory] = useState([]);

    // Bulk Upload State
    const [bulkParsedData, setBulkParsedData] = useState([]);
    const [bulkLoading, setBulkLoading] = useState(false);
    const [bulkMessage, setBulkMessage] = useState("");
    const [bulkErrors, setBulkErrors] = useState([]);
    const [openBulkErrorModal, setOpenBulkErrorModal] = useState(false);

    // Allotment State
    const [openAllotModal, setOpenAllotModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [allotQty, setAllotQty] = useState('');
    const [currentStock, setCurrentStock] = useState(null); // For availability check

    // Purchase Request State
    const [openPurchaseModal, setOpenPurchaseModal] = useState(false);
    const [purchaseQty, setPurchaseQty] = useState('');

    // Add Stock State
    const [openAddStockModal, setOpenAddStockModal] = useState(false);
    const [stores, setStores] = useState([]);
    const [allItems, setAllItems] = useState([]);
    const [newStock, setNewStock] = useState({ storeid: '', itemid: '', quantity: '' });

    // Print State
    const [printPRData, setPrintPRData] = useState(null);
    const [prConfigData, setPrConfigData] = useState({
        institutionname: "People's Group",
        address: "Karond Bhanpur By Pass Road, Bhopal-462037",
        phone: "+91-0755-4005013",
        prshort: 'PU'
    });
    const [configId, setConfigId] = useState(null);
    const [selectedStoreForConfig, setSelectedStoreForConfig] = useState('global');


    // Create PR Tab State
    const [cart, setCart] = useState([]);
    const [history, setHistory] = useState([]); // PR History
    const [createPrCategory, setCreatePrCategory] = useState('');
    const [createPrType, setCreatePrType] = useState('');
    const [createPrItem, setCreatePrItem] = useState(null);
    const [createPrQty, setCreatePrQty] = useState('');
    const [createPrRemarks, setCreatePrRemarks] = useState('');
    const [createPrUnit, setCreatePrUnit] = useState('');
    const [createPrMake, setCreatePrMake] = useState('');
    const [prRemarks, setPrRemarks] = useState('');
    const [apiCategories, setApiCategories] = useState([]);
    const [apiTypes, setApiTypes] = useState([]);
    const [apiUnits, setApiUnits] = useState([]);

    // GRN State
    const [gatePasses, setGatePasses] = useState([]);
    const [completedGRNs, setCompletedGRNs] = useState([]);
    const [openGRNModal, setOpenGRNModal] = useState(false);
    const [selectedGatePass, setSelectedGatePass] = useState(null);
    const [grnItems, setGrnItems] = useState([]);
    const [grnRemarks, setGrnRemarks] = useState('');

    // Local Purchase History State
    const [localPurchaseHistory, setLocalPurchaseHistory] = useState([]);
    const [openEditLocalPOModal, setOpenEditLocalPOModal] = useState(false);
    const [editLocalPO, setEditLocalPO] = useState(null);

    // Inventory Edit/Delete State
    const [openEditStockModal, setOpenEditStockModal] = useState(false);
    const [editStockItem, setEditStockItem] = useState(null);

    // Local Purchase Restructure State
    const [localPurchaseSubTab, setLocalPurchaseSubTab] = useState(0);
    const [budgetHeads, setBudgetHeads] = useState([]);

    // Master Data Management States
    const [masterTabValue, setMasterTabValue] = useState(0);
    const [masterItemTypes, setMasterItemTypes] = useState([]);
    const [masterItemCategories, setMasterItemCategories] = useState([]);
    const [masterItemUnits, setMasterItemUnits] = useState([]);
    const [masterItems, setMasterItems] = useState([]);
    const [masterFormOpen, setMasterFormOpen] = useState(false);
    const [masterCurrentItem, setMasterCurrentItem] = useState({});
    const [masterContext, setMasterContext] = useState('item');
    const [masterFormMode, setMasterFormMode] = useState('create');
    const [masterSearchQuery, setMasterSearchQuery] = useState('');

    // Manual Gate Pass States
    const [manualGPDirection, setManualGPDirection] = useState('Inward');
    const [manualGPOrderType, setManualGPOrderType] = useState('PO');
    const [manualGPNpoType, setManualGPNpoType] = useState('LPO');
    const [allPotentialPOs, setAllPotentialPOs] = useState([]);
    const [gpHistory, setGPHistory] = useState([]);
    const [openManualGPModal, setOpenManualGPModal] = useState(false);
    const [selectedGPPO, setSelectedGPPO] = useState(null);
    const [manualGPItems, setManualGPItems] = useState([]);
    const [gpVehicleNo, setGPVehicleNo] = useState('');
    const [gpDriverName, setGPDriverName] = useState('');
    const [gpContactNo, setGPContactNo] = useState('');
    const [gpDcInvoiceNo, setGPDcInvoiceNo] = useState('');
    const [gpRemarks, setGPRemarks] = useState('');
    const [localPoApproxAmount, setLocalPoApproxAmount] = useState('');
    const [selectedStoreForLocalPurchase, setSelectedStoreForLocalPurchase] = useState(null); // Added

    // Update Actual PO State
    const [updateActualPO, setUpdateActualPO] = useState(null);
    const [newActualAmount, setNewActualAmount] = useState('');

    // Local GRN State
    const [localGRNModal, setLocalGRNModal] = useState(false);
    const [localGRNSelectedPO, setLocalGRNSelectedPO] = useState(null);
    const [localGRNItems, setLocalGRNItems] = useState([]);
    const [localGRNRemarks, setLocalGRNRemarks] = useState('');
    const [localOrderType, setLocalOrderType] = useState('LPO'); // LPO, Cash Memo, Imprest
    const [completedLocalGRNs, setCompletedLocalGRNs] = useState([]);
    const [userDepartments, setUserDepartments] = useState([]);
    const [selectedStoreIdForPR, setSelectedStoreIdForPR] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // PR History Edit State
    const [openEditHistoryModal, setOpenEditHistoryModal] = useState(false);
    const [editHistoryItem, setEditHistoryItem] = useState(null);

    // PR History Print Selection State
    const [selectedPRForPrint, setSelectedPRForPrint] = useState('');

    // Edit PR (redirect to Create PR tab with existing PR number)
    const [editPRNumber, setEditPRNumber] = useState('');
    const [existingPRItems, setExistingPRItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedRequests, setSelectedRequests] = useState([]);



    // Vendor Data State
    const [vendors, setVendors] = useState([]);
    const [vendorItems, setVendorItems] = useState([]);

    const fetchCategories = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallitemcategoryds2?colid=${global1.colid}`);
            const items = res.data.data.items || [];
            if (items.length > 0) {
                setApiCategories(items.map(c => c.name || c.category).filter(Boolean));
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchTypes = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallitemtypeds2?colid=${global1.colid}`);
            const itemTypes = res.data.data.itemTypes || [];
            if (itemTypes.length > 0) {
                setApiTypes(itemTypes.map(t => t.name || t.itemtype).filter(Boolean));
            }
        } catch (error) {
            console.error('Error fetching types:', error);
        }
    };

    const fetchUnits = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallitemunitds2?colid=${global1.colid}`);
            const items = res.data.data.items || [];
            if (items.length > 0) {
                setApiUnits(items.map(u => u.name || u.unitcode || u.unit).filter(Boolean));
            }
        } catch (error) {
            console.error('Error fetching units:', error);
        }
    };


    const handleAddToCart = () => {
        if (!createPrItem || !createPrQty || !selectedStoreIdForPR) {
            alert("Please select Store, Item and Quantity");
            return;
        }

        const selectedStoreObj = stores.find(s => s._id === selectedStoreIdForPR);

        const newItem = {
            itemid: createPrItem._id,
            itemcode: createPrItem.itemcode,
            itemname: createPrItem.itemname,
            quantity: createPrQty,
            unit: createPrUnit,
            remarks: createPrRemarks,
            make: createPrMake,
            category: createPrCategory || createPrItem.category || '',
            departmentname: '',
            storeid: selectedStoreObj?._id || '',
            storename: selectedStoreObj?.storename || ''
        };
        setCart([...cart, newItem]);
        setCreatePrItem(null);
        setCreatePrQty('');
        setCreatePrRemarks('');
        setCreatePrUnit('');
        setCreatePrMake('');
    };
    const handleGeneratePR = async () => {
        let prNum = editPRNumber; // Use existing PR number if editing

        if (!prNum) {
            // Fetch store specific config to get the correct prshort prefix
            let storePrShort = 'PU';
            if (cart.length > 0 && cart[0].storeid) {
                try {
                    const res = await ep1.get(`/api/v2/getprconfigds2?colid=${global1.colid}&storeid=${cart[0].storeid}`);
                    if (res.data.data && res.data.data.prshort) {
                        storePrShort = res.data.data.prshort;
                    } else if (prConfigData.prshort) {
                        storePrShort = prConfigData.prshort;
                    }
                } catch (e) {
                    console.error("Error fetching store PR config for prefix", e);
                }
            }

            // Generate sequential PR Number: {prefix}{YYYY}{MM}{seq}
            const date = new Date();
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const prefix = storePrShort;
            const baseCode = `${prefix}-${yyyy}${mm}`;
            // Fetch existing PRs to determine next sequence
            let seq = 1;
            try {
                const res = await ep1.get(`/api/v2/getallstorerequisationds2?colid=${global1.colid}`);
                const allReqs = res.data.data.requisitions || [];
                const matching = allReqs.filter(r => r.prnumber && r.prnumber.startsWith(baseCode));
                if (matching.length > 0) {
                    const maxSeq = Math.max(...matching.map(r => {
                        const parts = r.prnumber.split('-');
                        return parseInt(parts[parts.length - 1], 10) || 0;
                    }));
                    seq = maxSeq + 1;
                }
            } catch (e) { console.error('Error fetching PRs for sequence:', e); }
            prNum = `${baseCode}-${String(seq).padStart(3, '0')}`;
        }

        try {
            // Loop and Save
            for (const item of cart) {
                await ep1.post('/api/v2/addstorerequisationds2', {
                    itemid: item.itemid,
                    itemname: item.itemname,
                    itemcode: item.itemcode,
                    name: global1.name,
                    storeid: item.storeid,
                    store: item.storename,
                    quantity: Number(item.quantity),
                    reqdate: new Date(),
                    reqstatus: 'Purchase Requested',
                    colid: global1.colid,
                    user: global1.user,
                    prnumber: prNum,
                    category: item.category,
                    departmentname: item.departmentname,
                    remarks: item.remarks,
                    make: item.make || '',
                    unit: item.unit || '',
                    prRemarks: prRemarks || ''
                });
            }

            const actionLabel = editPRNumber ? 'Items Added to Existing PR' : 'PR Generated Successfully';
            alert(`${actionLabel}! PR Number: ${prNum}`);

            // Clear cart and edit state
            setCart([]);
            setEditPRNumber('');
            setExistingPRItems([]);
            setPrRemarks('');

            // Print the PR
            handleReprint(prNum);

        } catch (error) {
            console.error("Error generating PR:", error);
            alert("Failed to generate PR.");
        }
    };

    const fetchPRConfig = async (storeId = selectedStoreForConfig) => {
        try {
            const url = (storeId && storeId !== 'global')
                ? `/api/v2/getprconfigds2?colid=${global1.colid}&storeid=${storeId}`
                : `/api/v2/getprconfigds2?colid=${global1.colid}`;
            const response = await ep1.get(url);
            if (response.data.data) {
                const data = response.data.data;
                if (storeId && storeId !== 'global' && data.storeid !== storeId) {
                    setConfigId(null);
                } else {
                    setConfigId(data._id);
                }
                setPrConfigData({
                    institutionname: data.institutionname || "People's Group",
                    address: data.address || "Karond Bhanpur By Pass Road, Bhopal-462037",
                    phone: data.phone || "+91-0755-4005013",
                    prshort: data.prshort || 'PU'
                });
            } else {
                setConfigId(null);
                setPrConfigData({
                    institutionname: "People's Group",
                    address: "Karond Bhanpur By Pass Road, Bhopal-462037",
                    phone: "+91-0755-4005013",
                    prshort: 'PU'
                });
            }
        } catch (error) {
            console.error('Error fetching PR Config:', error);
        }
    };

    const handleStoreConfigChange = (storeId) => {
        setSelectedStoreForConfig(storeId);
        fetchPRConfig(storeId);
    };

    const handleSaveConfig = async () => {
        try {
            const payload = {
                ...prConfigData,
                colid: global1.colid,
                user: global1.user,
                name: global1.name
            };
            if (selectedStoreForConfig !== 'global') {
                payload.storeid = selectedStoreForConfig;
                const storeObj = stores.find(s => s._id === selectedStoreForConfig);
                if (storeObj) payload.storename = storeObj.storename;
            }

            if (configId) {
                await ep1.post(`/api/v2/updateprconfigds2?id=${configId}`, payload);
            } else {
                await ep1.post('/api/v2/addprconfigds2', payload);
                fetchPRConfig();
            }
            alert('Configuration Saved Successfully');
        } catch (error) {
            console.error('Error saving config:', error);
            alert('Failed to save configuration');
        }
    };

    const fetchVendorsList = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallvendords2?colid=${global1.colid}`);
            setVendors(res.data.data?.vendors || []);
        } catch (e) { console.error('Error fetching vendors', e); }
    };

    const fetchVendorItemsList = async () => {
        try {
            const res = await ep1.get(`/api/v2/getallvendoritemds2?colid=${global1.colid}`);
            setVendorItems(res.data.data?.vendorItems || []);
        } catch (e) { console.error('Error fetching vendor items', e); }
    };

    useEffect(() => {
        if (tabValue === 0) fetchRequests();
        else if (tabValue === 1) {
            fetchInventory();
            fetchStores();
            fetchAllItems();
        } else if (tabValue === 2) {
            fetchStores();
            fetchAllItems();
        } else if (tabValue === 3) {
            fetchHistory();
        } else if (tabValue === 4) {
            setupLocalPurchaseTab();
            fetchStores();
            fetchAllItems();
            fetchLocalPurchaseHistory();
            fetchCompletedLocalGRNs();
        } else if (tabValue === 5) {
            fetchStores();
        } else if (tabValue === 7) {
            fetchVendorsList();
        } else if (tabValue === 8) {
            fetchVendorsList();
            fetchAllItems();
            fetchVendorItemsList();
        }

        // Always fetch config
        fetchPRConfig();
    }, [tabValue, statusFilter]);

    const [localPoAmount, setLocalPoAmount] = useState('');
    const [localPoVendor, setLocalPoVendor] = useState('');
    const [localPoCategory, setLocalPoCategory] = useState('');
    const [localPoType, setLocalPoType] = useState('');
    const [localPoItem, setLocalPoItem] = useState(null);
    const [localPoUnit, setLocalPoUnit] = useState('');
    const [localPoQty, setLocalPoQty] = useState('');
    const [localPoRemarks, setLocalPoRemarks] = useState('');
    const [localPoMake, setLocalPoMake] = useState('');
    const [localCart, setLocalCart] = useState([]);

    // Printing States
    const [isLocalPrintModalOpen, setIsLocalPrintModalOpen] = useState(false);
    const [printPoData, setPrintPoData] = useState(null);
    const [printPoItems, setPrintPoItems] = useState([]);
    const [printVendorData, setPrintVendorData] = useState(null);

    const fetchLocalPurchaseHistory = async () => {
        try {
            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];
            const userMapping = mappings.find(m => m.user === global1.user || m.userid === global1.user);

            const res = await ep1.get(`/api/v2/getallstorepoorderds2?colid=${global1.colid}&poType=Local`);
            let poOrders = res.data.data.poOrders || [];
            // Filter by user's store if mapping found
            if (userMapping) {
                poOrders = poOrders.filter(po => po.storeid === userMapping.storeid || po.storename === userMapping.store);
            }
            setLocalPurchaseHistory(poOrders.map(po => ({ ...po, id: po._id })));
        } catch (e) {
            console.error('Error fetching local purchase history:', e);
        }
    };

    const fetchCompletedLocalGRNs = async () => {
        try {
            const res = await ep1.get(`/api/v2/getalllocalgrnds2?colid=${global1.colid}`);
            setCompletedLocalGRNs((res.data.data || []).map(g => ({ ...g, id: g._id })));
        } catch (e) {
            console.error('Error fetching completed local GRNs:', e);
        }
    };

    const handlePrintLocalGRN = (grn) => {
        const printWindow = window.open('', '', 'height=900,width=900');
        printWindow.document.write('<html><head><title>Local GRN - ' + (grn.grnNo || '') + '</title></head><body><div id="local-grn-print-root"></div></body></html>');
        printWindow.document.close();
        const root = createRoot(printWindow.document.getElementById('local-grn-print-root'));
        root.render(
            <GRNTemplate2
                poData={grn}
                items={grn.items || []}
                grnNumber={grn.grnNo}
                instituteName={prConfigData.institutionname}
                instituteAddress={prConfigData.address}
                institutePhone={prConfigData.phone}
                extraData={{
                    poid: grn.lpoId,
                    vendorName: grn.vendorName,
                    receivedBy: grn.receivedBy,
                    grnDate: grn.grnDate,
                    remarks: grn.remarks
                }}
            />
        );
        setTimeout(() => { printWindow.focus(); printWindow.print(); }, 1000);
    };

    const handleDeleteLocalPO = async (id) => {
        if (!window.confirm('Are you sure you want to delete this local purchase record?')) return;
        try {
            await ep1.post(`/api/v2/deletestorepoorderds2?id=${id}`);
            setLocalPurchaseHistory(prev => prev.filter(p => p._id !== id));
        } catch (e) {
            alert('Failed to delete: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleSaveEditLocalPO = async () => {
        if (!editLocalPO) return;
        try {
            await ep1.post(`/api/v2/updatestorepoorderds2?id=${editLocalPO._id}`, {
                vendorname: editLocalPO.vendorname,
                actualAmount: Number(editLocalPO.actualAmount),
                price: Number(editLocalPO.actualAmount),
                netprice: Number(editLocalPO.actualAmount),
                postatus: editLocalPO.postatus,
                colid: global1.colid
            });
            setOpenEditLocalPOModal(false);
            fetchLocalPurchaseHistory();
        } catch (e) {
            alert('Failed to update: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleDeleteStockItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this inventory item?')) return;
        try {
            await ep1.post(`/api/v2/deletestoreitemds2?id=${id}`);
            setInventory(prev => prev.filter(i => i._id !== id));
        } catch (e) {
            alert('Failed to delete: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleSaveEditStock = async () => {
        if (!editStockItem) return;
        try {
            await ep1.post(`/api/v2/updatestoreitemds2?id=${editStockItem._id}`, {
                quantity: Number(editStockItem.quantity),
                status: editStockItem.status,
                colid: global1.colid
            });
            setOpenEditStockModal(false);
            fetchInventory();
        } catch (e) {
            alert('Failed to update: ' + (e.response?.data?.message || e.message));
        }
    };

    const setupLocalPurchaseTab = async () => {
        try {
            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];
            const userMappings = mappings.filter(m => m.user === global1.user || m.userid === global1.user);

            if (userMappings.length > 0) {
                // If there's a current selection, keep it, otherwise default to first
                const currentId = selectedStoreForLocalPurchase?._id || userMappings[0].storeid;
                fetchCashBalanceAndBudgets(currentId);

                // Track correct store object for selection
                const storeMatch = userMappings.find(m => m.storeid === currentId);
                if (storeMatch) {
                    setSelectedStoreForLocalPurchase({ _id: storeMatch.storeid, storename: storeMatch.store });
                }
            }
        } catch (e) {
            console.error("error setting up local purchase tab", e);
        }
    };

    const fetchCashBalanceAndBudgets = async (storeid) => {
        if (!storeid) return;
        try {
            const res = await ep1.get(`/api/v2/getstorecashaccounts2?colid=${global1.colid}&storeid=${storeid}`);
            const account = res.data.data && res.data.data.length > 0 ? res.data.data[0] : null;
            // Removed approval threshold logic
        } catch (e) {
            console.error("error fetching cash balance/budgets", e);
        }
    };

    const handleAddToLocalCart = () => {
        if (!localPoItem || !localPoQty || !localPoApproxAmount) {
            alert('Please select item, quantity and enter approximate amount');
            return;
        }

        const newItem = {
            id: Date.now(),
            item: localPoItem,
            itemName: localPoItem.itemname,
            itemId: localPoItem._id,
            itemCode: localPoItem.itemcode,
            qty: Number(localPoQty),
            unit: localPoUnit,
            approxAmount: Number(localPoApproxAmount),
            category: localPoItem.category || localPoItem.itemtype || '-',
            make: localPoMake,
            orderType: localOrderType
        };

        setLocalCart([...localCart, newItem]);
        // Reset item fields
        setLocalPoItem(null);
        setLocalPoQty('');
        setLocalPoApproxAmount('');
        setLocalPoMake('');
    };

    const handleRemoveFromLocalCart = (id) => {
        setLocalCart(localCart.filter(item => item.id !== id));
    };

    const handleLocalPurchase = async () => {
        if (localCart.length === 0) {
            alert('Cart is empty. Please add items first.');
            return;
        }
        if (!localPoVendor) {
            alert('Please enter Vendor / Shop Name');
            return;
        }
        if (!selectedStoreForLocalPurchase) {
            alert('Please select a store');
            return;
        }

        setLoading(true);
        try {
            // Generate PU Number once for the whole batch
            const date = new Date();
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const uniq = String(Date.now()).slice(-4);
            const lpoNum = `PU-${yyyy}${mm}${uniq}`;

            const totalPoAmount = localCart.reduce((acc, curr) => acc + curr.approxAmount, 0);

            // 1. Create the PO Order
            const poPayload = {
                name: `${localOrderType}-${lpoNum}`,
                vendorname: localPoVendor,
                vendor: localPoVendor,
                year: yyyy.toString(),
                poid: lpoNum,
                postatus: 'Approved',
                poType: 'Local',
                localOrderType: localOrderType,
                deliveryType: 'Direct Local',
                colid: global1.colid,
                user: global1.user,
                price: totalPoAmount,
                netprice: totalPoAmount,
                actualAmount: 0,
                creatorName: global1.name || global1.user,
                storeid: selectedStoreForLocalPurchase._id,
                storename: selectedStoreForLocalPurchase.storename,
                remarks: localPoRemarks
            };

            const orderRes = await ep1.post('/api/v2/addstorepoorderds2', poPayload);

            // The backend returns success message "Store PO added successfully"
            if (orderRes.data) {
                // 2. Loop through cart and add items
                for (const cartItem of localCart) {
                    // Create PO Item
                    await ep1.post('/api/v2/addstorepoitemsds2', {
                        colid: global1.colid,
                        user: global1.user,
                        name: global1.name || global1.user,
                        poid: lpoNum, // Use lpoNum directly
                        itemid: cartItem.itemId,
                        itemcode: cartItem.itemCode,
                        itemname: cartItem.itemName,
                        category: cartItem.category,
                        vendor: localPoVendor || '-',
                        vendorid: localPoVendor,
                        unit: cartItem.unit,
                        make: cartItem.make,
                        quantity: cartItem.qty,
                        price: cartItem.approxAmount / cartItem.qty,
                        netprice: cartItem.approxAmount,
                        total: cartItem.approxAmount,
                        taxamount: 0,
                        tax: 0,
                        remarks: `Local Purchase: ${lpoNum}`
                    });

                    // 3. Create inventory item outline to wait for GRN
                    await ep1.post('/api/v2/addstoreitemds2', {
                        colid: global1.colid,
                        user: global1.user,
                        name: global1.name || global1.user,
                        storeid: selectedStoreForLocalPurchase._id,
                        storename: selectedStoreForLocalPurchase.storename,
                        itemid: cartItem.itemId,
                        itemcode: cartItem.itemCode,
                        itemname: cartItem.itemName,
                        quantity: 0,
                        type: cartItem.category,
                        status: 'Awaiting Delivery (GRN)',
                        remarks: `LPO: ${lpoNum}`
                    });
                }

                alert(`Local Purchase Order ${lpoNum} created successfully! Total: ₹${totalPoAmount}`);
                setLocalCart([]);
                setLocalPoVendor('');
                setLocalPoRemarks('');
                setLocalPoApproxAmount('');
                setLocalPoItem(null);
                setLocalPoUnit('');
                setLocalPoQty('');
                fetchLocalPurchaseHistory();
                setLocalPurchaseSubTab(1); // Go to tracking
            } else {
                alert('Error creating PO order: ' + (orderRes.data.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error in handleLocalPurchase:', error);
            const errMsg = error.response?.data?.message || error.message || 'Failed to process local purchase record.';
            alert('Error: ' + errMsg);
        } finally {
            setLoading(false);
        }
    };

    const handlePrintLocalPO = async (po) => {
        try {
            setLoading(true);
            const res = await ep1.get(`/api/v2/getallstorepoitemsds2?colid=${global1.colid}&poid=${po.poid}`);
            const items = res.data.data.poItems || [];

            // Try to fetch vendor details for more info
            let vendorData = null;
            try {
                const vRes = await ep1.get(`/api/v2/getallvendords2?colid=${global1.colid}`);
                const allVendors = vRes.data.data.vendors || [];
                vendorData = allVendors.find(v => v.vendorname === po.vendorname || v.vendorname === po.vendor);
            } catch (e) {
                console.warn("Could not fetch full vendor details for print", e);
            }

            setPrintPoData(po);
            setPrintPoItems(items);
            setPrintVendorData(vendorData);
            setIsLocalPrintModalOpen(true);
        } catch (error) {
            console.error('Error fetching PO items for print:', error);
            alert('Failed to load PO details for printing.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenLocalGRN = async (po) => {
        setLocalGRNSelectedPO(po);
        try {
            setLoading(true);
            const res = await ep1.get(`/api/v2/getallstorepoitemsds2?colid=${global1.colid}&poid=${po.poid}`);
            const poItems = res.data.data.poItems || [];
            // Extra safety: double-filter by poid on client side
            const filtered = poItems.filter(it => it.poid === po.poid);

            if (filtered.length > 0) {
                setLocalGRNItems(filtered.map(it => ({
                    ...it,
                    quantity: it.receiveqty || it.quantity // Default to full quantity
                })));
            } else {
                // Fallback for older records
                setLocalGRNItems([{
                    itemname: "Local Purchase Item",
                    itemcode: po.poid,
                    category: po.category || '-',
                    vendor: po.vendorname || po.vendor || '-',
                    price: po.price || po.approxAmount || 0,
                    quantity: 1,
                    unit: "Qty"
                }]);
            }
        } catch (e) {
            console.error('Error opening Local GRN:', e);
            setLocalGRNItems([{
                itemname: "Failed to fetch items",
                quantity: 0
            }]);
        } finally {
            setLoading(false);
        }
        setLocalGRNRemarks('');
        setLocalGRNModal(true);
    };

    const handleUpdateActualAmount = async () => {
        if (!newActualAmount || isNaN(newActualAmount)) return alert("Enter valid Actual Amount");
        const actAmt = Number(newActualAmount);

        try {
            const res = await ep1.post(`/api/v2/updatelpoactualamount2`, {
                colid: global1.colid,
                poid: updateActualPO.poid,
                newActualAmount: actAmt,
                user: global1.user
            });
            alert(res.data.message);
            setUpdateActualPO(null);
            setNewActualAmount('');
            fetchCashBalanceAndBudgets();
            fetchLocalPurchaseHistory();
        } catch (e) {
            console.error(e);
            alert(e.response?.data?.message || "Failed to update actual amount.");
        }
    };

    const handleCreateLocalGRN = async () => {
        if (!localGRNSelectedPO) return alert("Select PO");
        try {
            const date = new Date();
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const uniq = String(Date.now()).slice(-4);
            const grnData = {
                grnNo: `GRN-${yyyy}${mm}${uniq}`,
                lpoId: localGRNSelectedPO.poid,
                storeid: localGRNSelectedPO.storeid,
                storeName: localGRNSelectedPO.storename,
                vendorName: localGRNSelectedPO.vendorname || localGRNSelectedPO.vendor || '',
                items: localGRNItems,
                receivedBy: global1.name || global1.user,
                colid: global1.colid
            };
            await ep1.post('/api/v2/addlocalgrnds2', grnData);

            // Now update the pending inventory item's quantity to reflect delivery
            // We'd usually call an endpoint to update storeitem quantity based on remarks logic.

            alert('Local GRN created successfully!');
            setLocalGRNModal(false);
            fetchCompletedLocalGRNs(); // Refresh history
            fetchLocalPurchaseHistory(); // Refresh pending
            // Optional: Automatically trigger print for the new GRN
            // handlePrintLocalGRN({ ...grnData, items: localGRNItems, vendorName: localGRNSelectedPO.vendorname || localGRNSelectedPO.vendor });
        } catch (error) {
            console.error(error);
            alert("Failed to create GRN: " + (error.response?.data?.error || error.message));
        }
    };

    const fetchRequests = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallrequisationds2?colid=${global1.colid}`);
            let all = response.data.data.requisitions || [];

            // Filter by Assigned Stores
            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];
            // Match against both 'user' and 'userid' for robustness
            const userMappings = mappings.filter(m => m.user === global1.user || m.userid === global1.user);

            if (userMappings.length > 0) {
                const allowedStoreIds = userMappings.map(m => m.storeid).filter(Boolean);
                const allowedStoreNames = userMappings.map(m => m.store?.trim().toLowerCase()).filter(Boolean);

                all = all.filter(r => {
                    const matchId = r.storeid && allowedStoreIds.includes(r.storeid);
                    const matchName = r.storename && allowedStoreNames.includes(r.storename.trim().toLowerCase());
                    return matchId || matchName;
                });
            }

            // Show EVERYTHING except 'Rejected' as requested for max visibility
            let filtered = all.filter(r => r.reqstatus !== 'Rejected');

            if (statusFilter !== 'All') {
                filtered = filtered.filter(r => r.reqstatus === statusFilter);
            }

            setRequests(filtered.map(r => ({ ...r, id: r._id })));
        } catch (error) {
            console.error('Error fetching requests:', error);
        }
    };

    const [allowedStoresDebug, setAllowedStoresDebug] = useState([]);

    const fetchInventory = async () => {
        try {
            const response = await ep1.get(`/api/v2/getallstoreitemds2?colid=${global1.colid}`);
            let items = response.data.data.storeItems || [];

            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];
            const userMappings = mappings.filter(m => m.user === global1.user || m.userid === global1.user);

            if (userMappings.length > 0) {
                const allowedStoreNames = userMappings.map(m => m.store ? m.store.trim().toLowerCase() : "");
                const allowedStoreIds = userMappings.map(m => m.storeid);

                items = items.filter(i => {
                    const itemStoreName = i.storename?.trim().toLowerCase() || "";
                    return allowedStoreIds.includes(i.storeid) || (itemStoreName && allowedStoreNames.includes(itemStoreName));
                });
            }

            setInventory(items.map(i => ({ ...i, id: i._id })));
        } catch (error) {
            console.error('Error fetching inventory:', error);
        }
    };

    const fetchHistory = async () => {
        try {
            // Fetch sent requests (storerequisationds2)
            const response = await ep1.get(`/api/v2/getallstorerequisationds2?colid=${global1.colid}`);
            let all = response.data.data.requisitions || [];

            // Filter by Assigned Stores
            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];
            const userMappings = mappings.filter(m => m.user === global1.user || m.userid === global1.user);

            const allowedStoreIds = userMappings.map(m => m.storeid).filter(Boolean);
            const allowedStoreNames = userMappings.map(m => m.store?.trim().toLowerCase()).filter(Boolean);

            all = all.filter(r =>
                r.user === global1.user || // The user created it
                allowedStoreIds.includes(r.storeid) ||
                (r.storename && allowedStoreNames.includes(r.storename.trim().toLowerCase())) ||
                (r.store && allowedStoreNames.includes(r.store.trim().toLowerCase()))
            );

            // Filter for those that have a PR Number (indicating they were generated via new tab) or just all
            setHistory(all.map(r => ({ ...r, id: r._id })));
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    const handleReprint = async (prNumber) => {
        if (!prNumber) {
            alert("No PR Number found for this record.");
            return;
        }

        // Filter all items with this PR Number
        const itemsToPrint = history.filter(item => item.prnumber === prNumber);

        if (itemsToPrint.length === 0) {
            alert("No items found for this PR.");
            return;
        }

        // Fetch store specific config
        let specificConfig = prConfigData;
        if (itemsToPrint[0].storeid) {
            try {
                const res = await ep1.get(`/api/v2/getprconfigds2?colid=${global1.colid}&storeid=${itemsToPrint[0].storeid}`);
                if (res.data.data) {
                    specificConfig = res.data.data;
                }
            } catch (e) {
                console.error("Error fetching store specific config for reprint", e);
            }
        }

        setPrintConfig({ prNumber: prNumber });

        // Open Print
        const printWindow = window.open('', '', 'height=800,width=800');
        printWindow.document.write('<html><head><title>Print PR</title>');
        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();

        const root = createRoot(printWindow.document.getElementById('print-root'));

        const createdByName = global1.name || global1.user || 'Unknown';

        // Read PR-level remarks from the first item (saved to DB)
        const savedPRRemarks = itemsToPrint[0]?.prRemarks || prRemarks || '';

        root.render(
            <PRTemplate2
                requestData={{}} // Empty fallback
                items={itemsToPrint}
                prNumber={prNumber}
                instituteName={specificConfig.institutionname || prConfigData.institutionname}
                instituteAddress={specificConfig.address || prConfigData.address}
                institutePhone={specificConfig.phone || prConfigData.phone}
                createdByName={createdByName}
                prRemarks={savedPRRemarks}
            />
        );

        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 1000);
    };

    const handleEditHistory = async (row) => {
        // Redirect to Create PR tab with the existing PR number pre-loaded
        const prNumber = row.prnumber;
        if (!prNumber) {
            alert('No PR Number found for this record.');
            return;
        }
        setEditPRNumber(prNumber);
        setCart([]); // Clear cart so user adds new items fresh

        // Fetch existing items for this PR number
        try {
            const res = await ep1.get(`/api/v2/getallstorerequisationds2?colid=${global1.colid}`);
            const allReqs = res.data.data.requisitions || [];
            const prItems = allReqs.filter(r => r.prnumber === prNumber);
            setExistingPRItems(prItems.map(r => ({ ...r, id: r._id })));
        } catch (e) {
            console.error('Error fetching existing PR items:', e);
            setExistingPRItems([]);
        }

        setTabValue(2); // Switch to Create PR tab
        // Fetch required data for Create PR tab
        fetchStores();
        fetchAllItems();
    };

    const handleSaveEditHistory = async () => {
        try {
            await ep1.post(`/api/v2/updatestorerequisationds2?id=${editHistoryItem._id}`, editHistoryItem);
            alert("PR item updated successfully");
            setOpenEditHistoryModal(false);
            // Refresh existing items list if we're in edit mode
            if (editPRNumber) {
                const res = await ep1.get(`/api/v2/getallstorerequisationds2?colid=${global1.colid}`);
                const allReqs = res.data.data.requisitions || [];
                const prItems = allReqs.filter(r => r.prnumber === editPRNumber);
                setExistingPRItems(prItems.map(r => ({ ...r, id: r._id })));
            }
            fetchHistory();
        } catch (error) {
            console.error("Error updating PR:", error);
            alert("Failed to update PR");
        }
    };

    // Delete a single existing item from a PR
    const handleDeleteExistingPRItem = async (item) => {
        if (!window.confirm(`Are you sure you want to delete "${item.itemname}" from this PR?`)) return;
        try {
            await ep1.get(`/api/v2/deletestorerequisationds2?id=${item._id}`);
            setExistingPRItems(prev => prev.filter(i => i._id !== item._id));
        } catch (e) {
            alert('Failed to delete: ' + (e.response?.data?.message || e.message));
        }
    };

    // Open edit dialog for an existing PR item
    const handleEditExistingPRItem = (item) => {
        setEditHistoryItem({ ...item });
        setOpenEditHistoryModal(true);
    };

    // Print all items for a selected PR number from the dropdown
    const handlePrintSelectedPR = () => {
        if (!selectedPRForPrint) {
            alert('Please select a PR Number to print.');
            return;
        }
        handleReprint(selectedPRForPrint);
    };

    const fetchStores = async () => {
        try {
            // 1. Fetch All Stores
            const res = await ep1.get(`/api/v2/getallstoremasterds2?colid=${global1.colid}`);
            const allStores = res.data.data.stores || [];

            // 2. Fetch User-Store Mappings
            const mapRes = await ep1.get(`/api/v2/getallstoreuserds2?colid=${global1.colid}`);
            const mappings = mapRes.data.data.storeUsers || [];

            // 3. Check for Mapping
            // Using global1.user (which should be email/username) to match 'user' field in storeuserds
            // Also checking 'userid' if available, but 'user' field seems primary based on previous context
            const userMappings = mappings.filter(m => m.user === global1.user || m.userid === global1.user);

            if (userMappings.length > 0) {
                // User is restricted to specific stores
                const allowedStoreIds = userMappings.map(m => m.storeid);
                // Also match by store name if ID is missing (fallback)
                const allowedStoreNames = userMappings.map(m => m.store);

                const filteredStores = allStores.filter(s =>
                    allowedStoreIds.includes(s._id) || allowedStoreNames.includes(s.storename)
                );
                setStores(filteredStores);
            } else {
                // No mapping found -> Show ALL stores (Admin/Default)
                setStores(allStores);
            }

        } catch (e) {
            console.error("Error fetching stores:", e);
        }
    };
    const fetchAllItems = async () => { try { const res = await ep1.get(`/api/v2/getallitemmasterds2?colid=${global1.colid}`); setAllItems(res.data.data.items || []); } catch (e) { console.error(e); } };

    // --- Allotment Logic ---
    const handleOpenAllot = async (request) => {
        setSelectedRequest(request);
        setAllotQty(request.quantity); // Default to full amount
        setCurrentStock('Checking...');
        setOpenAllotModal(true);

        // Fetch Live Stock Availability
        try {
            const invRes = await ep1.get(`/api/v2/getallstoreitemds2?colid=${global1.colid}`);
            const storeItems = invRes.data.data.storeItems || [];

            console.log('DEBUG: Finding stock for request:', request);
            console.log('DEBUG: Total store items in database for this colid:', storeItems.length);

            const matchingItem = storeItems.find(si => {
                // Normalize names for comparison
                const rItemName = (request.itemname || request.item || "").trim().toLowerCase();
                const siItemName = (si.itemname || si.item || "").trim().toLowerCase();
                const rStoreName = (request.storename || request.store || "").trim().toLowerCase();
                const siStoreName = (si.storename || si.store || "").trim().toLowerCase();

                // Item Match - check code if possible, otherwise rely on name
                let itemMatch = false;
                if (request.itemcode && si.itemcode && request.itemcode === si.itemcode) {
                    itemMatch = true;
                } else if (rItemName && siItemName && rItemName === siItemName) {
                    itemMatch = true;
                }

                // Store Match
                let storeMatch = false;
                if (request.storeid && si.storeid && request.storeid === si.storeid) {
                    storeMatch = true;
                } else if (rStoreName && siStoreName && rStoreName === siStoreName) {
                    storeMatch = true;
                }

                return itemMatch && storeMatch;
            });

            console.log('DEBUG: Resulting matchingItem:', matchingItem);
            setCurrentStock(matchingItem ? (matchingItem.quantity || 0) : 0);
        } catch (error) {
            console.error(error);
            setCurrentStock('Error');
        }
    };

    const submitAllotment = async () => {
        if (Number(allotQty) > Number(currentStock)) {
            alert(`Insufficient Stock! Available: ${currentStock}`);
            return;
        }

        try {
            // Re-fetch to get ID (or store it in state, but logic needs matchingItem ID)
            const invRes = await ep1.get(`/api/v2/getallstoreitemds2?colid=${global1.colid}`);
            const storeItems = invRes.data.data.storeItems || [];
            const matchingItem = storeItems.find(si =>
                ((selectedRequest.itemcode && si.itemcode === selectedRequest.itemcode) ||
                    (selectedRequest.itemname && si.itemname === selectedRequest.itemname) ||
                    (selectedRequest.itemid && si.itemid === selectedRequest.itemid)) &&
                si.storeid === selectedRequest.storeid
            );

            if (!matchingItem) {
                alert('Item not found in inventory during processing.');
                return;
            }

            const response = await ep1.post('/api/v2/allotitem2', {
                requestId: selectedRequest._id,
                storeItemId: matchingItem._id,
                quantity: Number(allotQty),
                storeId: selectedRequest.storeid,
                itemId: selectedRequest.itemcode,
                userId: global1.user || 'StoreManager',
                colid: global1.colid
            });
            alert(response.data.message);
            setOpenAllotModal(false);
            fetchRequests();
        } catch (error) {
            console.error('Error allotting item:', error);
            alert('Failed to allot item.');
        }
    };

    // --- Purchase Request Logic ---
    const handleRequestPurchase = (request) => {
        setSelectedRequest(request);
        setPurchaseQty(request.quantity);
        setOpenPurchaseModal(true);
    };

    const submitPurchaseRequest = async () => {
        try {
            const storeObj = stores.find(s => s._id === selectedRequest.storeid);
            const itemMaster = allItems.find(i => i.itemcode === selectedRequest.itemcode);

            // 1. Add to Purchase Cell
            await ep1.post('/api/v2/addstorerequisationds2', {
                itemid: itemMaster?._id || selectedRequest.itemid,
                itemname: selectedRequest.itemname,
                name: `Purchase Request - ${selectedRequest.itemname}`,
                storeid: selectedRequest.storeid,
                store: selectedRequest.storename || storeObj?.storename || 'Unknown Store',
                quantity: Number(purchaseQty),
                reqdate: new Date(),
                reqstatus: 'Pending',
                colid: global1.colid,
                user: global1.user,
                category: itemMaster?.category || selectedRequest.category || '',
                departmentname: selectedRequest.departmentname || ''
            });

            // 2. Update Original Request Status
            await ep1.post(`/api/v2/updaterequisationds2?id=${selectedRequest._id}`, {
                reqstatus: 'Purchase Requested'
            });

            alert('Purchase Request Sent to Purchase Cell');
            setOpenPurchaseModal(false);
            fetchRequests();
        } catch (error) {
            console.error('Error sending purchase request:', error);
            alert('Failed to send request');
        }
    };

    // --- Add Stock Logic ---
    const handleAddStockSubmit = async () => {
        try {
            const selectedStore = stores.find(s => s._id === newStock.storeid);
            const selectedItem = allItems.find(i => i._id === newStock.itemid);

            await ep1.post('/api/v2/addstoreitemds2', {
                colid: global1.colid,
                user: global1.user,
                storeid: newStock.storeid,
                storename: selectedStore?.storename,
                itemid: newStock.itemid,
                itemcode: selectedItem?.itemcode,
                itemname: selectedItem?.itemname,
                category: selectedItem?.category,
                quantity: Number(newStock.quantity),
                type: selectedItem?.itemtype,
                status: 'Available'
            });
            alert('Stock Added Successfully');
            setOpenAddStockModal(false);
            fetchInventory();
        } catch (error) {
            console.error('Error adding stock:', error);
            alert('Failed to add stock');
        }
    };

    const handleDownloadTemplate = () => {
        const template = [
            {
                "Store Name": "",
                "Item Name": "",
                "Item Code": "",
                "Category": "",
                "Quantity": 0,
                "Type": "",
                "Unit": "",
                "Status": "Available",
                "Remarks": "Opening Stock"
            }
        ];
        const ws = XLSX.utils.json_to_sheet(template);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Inventory Template");
        XLSX.writeFile(wb, "inventory_bulk_upload_template.xlsx");
    };

    const handleBulkFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: "binary" });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);
                setBulkParsedData(data);
                alert(`${data.length} rows loaded. Click "Confirm Bulk Upload" to process.`);
            } catch (err) {
                alert("Error parsing Excel file.");
                console.error(err);
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleBulkSubmit = async () => {
        if (bulkParsedData.length === 0) return alert("No data to upload");
        if (!window.confirm(`Are you sure you want to upload ${bulkParsedData.length} items?`)) return;

        setBulkLoading(true);
        setBulkMessage("Processing bulk upload...");
        let successCount = 0;
        let failCount = 0;
        let errors = [];
        let localAllItems = [...allItems];

        try {
            for (const origRow of bulkParsedData) {
                // Normalize keys (trim and ignore case)
                const row = {};
                Object.keys(origRow).forEach(key => {
                    row[key.trim().toLowerCase()] = origRow[key];
                });

                const storeName = row["store name"]?.toString().trim();
                const itemCode = row["item code"]?.toString().trim();
                const itemName = row["item name"]?.toString().trim();
                const qty = Number(row["quantity"] || 0);

                if (!storeName) {
                    errors.push(`Row missing Store Name: ${JSON.stringify(origRow)}`);
                    failCount++;
                    continue;
                }

                // Find Store ID
                const store = stores.find(s => s.storename?.trim().toLowerCase() === storeName?.toLowerCase());
                if (!store) {
                    errors.push(`Store not found or not assigned: "${storeName}"`);
                    failCount++;
                    continue;
                }

                // Find Item ID (Match by Code first, then Name)
                let item = null;
                if (itemCode) {
                    item = localAllItems.find(i => i.itemcode?.toString().trim() === itemCode);
                }
                if (!item && itemName) {
                    item = localAllItems.find(i => i.itemname?.trim().toLowerCase() === itemName.toLowerCase());
                }

                // If still not found, CREATE in Item Master
                if (!item) {
                    try {
                        console.log(`Creating missing item master for: ${itemName || itemCode}`);
                        const masterRes = await ep1.post('/api/v2/additemmasterds2', {
                            colid: global1.colid,
                            user: global1.user,
                            name: global1.name || 'Bulk Upload',
                            itemname: itemName || `Item-${itemCode}`,
                            itemcode: itemCode,
                            itemtype: row["type"] || 'Consume',
                            category: row["category"] || 'General',
                            unit: row["unit"] || 'Nos',
                            status: 'Available'
                        });
                        item = masterRes.data.data.item;
                        // Add to both local tracking and state
                        localAllItems.push(item);
                        setAllItems(prev => [...prev, item]);
                    } catch (masterErr) {
                        console.error("Error creating item master:", masterErr);
                        errors.push(`Failed to create Item Master for "${itemName || itemCode}": ${masterErr.response?.data?.message || masterErr.message}`);
                        failCount++;
                        continue;
                    }
                }

                if (isNaN(qty)) {
                    errors.push(`Invalid quantity for item "${itemName}": ${row["quantity"]}`);
                    failCount++;
                    continue;
                }

                try {
                    await ep1.post('/api/v2/addstoreitemds2', {
                        colid: global1.colid,
                        user: global1.user,
                        storeid: store._id,
                        storename: store.storename,
                        itemid: item._id,
                        itemcode: item.itemcode,
                        itemname: item.itemname,
                        category: row["category"] || item.category,
                        quantity: qty,
                        type: row["type"] || item.itemtype,
                        status: row["status"] || 'Available',
                        remarks: row["remarks"] || 'Bulk Upload'
                    });
                    successCount++;
                } catch (apiErr) {
                    console.error("API Error adding item:", apiErr);
                    errors.push(`API Error for "${itemName}": ${apiErr.response?.data?.message || apiErr.message}`);
                    failCount++;
                }
            }

            if (errors.length > 0) {
                setBulkErrors(errors);
                setOpenBulkErrorModal(true);
            } else {
                alert(`Bulk Upload Successful! ${successCount} items added.`);
            }

            setBulkParsedData([]);
            fetchInventory();
        } catch (error) {
            console.error("Bulk upload main loop error:", error);
            alert("Error during bulk upload processing.");
        }
        setBulkLoading(false);
        setBulkMessage("");
    };
    const [openPrintDialog, setOpenPrintDialog] = useState(false);
    const [printConfig, setPrintConfig] = useState({
        prNumber: ''
    });
    const [requestToPrint, setRequestToPrint] = useState(null);

    const handlePrintPR = async (row) => {
        // Check if PR Number already exists
        let prNum = row.prnumber;

        if (!prNum) {
            // Generate sequential PR Number: {prefix}{YYYY}{MM}{seq}
            const date = new Date();
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            
            let prefix = prConfigData.prshort || 'PU';
            if (row.storeid) {
                try {
                    const storeConfigRes = await ep1.get(`/api/v2/getprconfigds2?colid=${global1.colid}&storeid=${row.storeid}`);
                    if (storeConfigRes.data && storeConfigRes.data.data && storeConfigRes.data.data.prshort) {
                        prefix = storeConfigRes.data.data.prshort;
                    }
                } catch (err) {
                    console.error("Error fetching store PR config", err);
                }
            }
            
            const baseCode = `${prefix}-${yyyy}${mm}`;
            let seq = 1;
            try {
                const seqRes = await ep1.get(`/api/v2/getallstorerequisationds2?colid=${global1.colid}`);
                const allReqs = seqRes.data.data.requisitions || [];
                const matching = allReqs.filter(r => r.prnumber && r.prnumber.startsWith(baseCode));
                if (matching.length > 0) {
                    const maxSeq = Math.max(...matching.map(r => {
                        const parts = r.prnumber.split('-');
                        return parseInt(parts[parts.length - 1], 10) || 0;
                    }));
                    seq = maxSeq + 1;
                }
            } catch (e) { console.error('Error fetching PRs for sequence:', e); }
            prNum = `${baseCode}-${String(seq).padStart(3, '0')}`;

            // Save to Backend
            try {
                await ep1.post(`/api/v2/updaterequisationds2?id=${row._id}`, {
                    prnumber: prNum,
                    colid: global1.colid
                });

                // Update Local State
                setRequests(prev => prev.map(r => r._id === row._id ? { ...r, prnumber: prNum } : r));
                setPrintPRData(prev => prev ? { ...prev, prnumber: prNum } : null);

            } catch (error) {
                console.error("Error saving PR Number:", error);
                alert("Could not generate/save PR Number. Printing with temporary ID.");
            }
        }

        setRequestToPrint(row);
        setPrintConfig({
            prNumber: prNum
        });
        setOpenPrintDialog(true);
    };

    const handlePrintIndent = (row) => {
        const printWindow = window.open('', '', 'height=900,width=900');
        printWindow.document.write('<html><head><title>Print Indent</title></head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();
        const root = createRoot(printWindow.document.getElementById('print-root'));
        root.render(
            <FacultyRequisitionPrintTemplate
                items={[row]}
                instituteName={prConfigData.institutionname}
                instituteAddress={prConfigData.address}
                institutePhone={prConfigData.phone}
                indentNumber={row.indentNumber}
                department={row.departmentname || ''}
                remark={row.remarks || ''}
                name={row.name || row.creatorname || row.username || ''}
            />
        );
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 1000);
    };

    const handlePrintSelectedRequests = () => {
        if (selectedRequests.length === 0) {
            alert('Please select at least one item to print.');
            return;
        }

        // Group selected items by department for Indent printing
        const grouped = {};
        selectedRequests.forEach(reqId => {
            const req = requests.find(r => r._id === reqId);
            if (!req) return;
            const key = req.departmentname || 'General';
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(req);
        });

        const printWindow = window.open('', '', 'height=800,width=800');
        printWindow.document.write('<html><head><title>Print Selected Indents</title>');
        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();

        const root = createRoot(printWindow.document.getElementById('print-root'));
        const deptGroups = Object.entries(grouped);

        const instName = prConfigData.institutionname;
        const instAddress = prConfigData.address;
        const instPhone = prConfigData.phone;

        root.render(
            <>
                {deptGroups.map(([deptName, items], idx) => {
                    const savedRemarks = items[0]?.remarks || '';
                    const createdByName = items[0]?.name || items[0]?.creatorname || items[0]?.username || 'Unknown';
                    const indentNumber = items[0]?.indentNumber || 'BULK';

                    return (
                        <div key={deptName} style={idx > 0 ? { pageBreakBefore: 'always' } : {}}>
                            <FacultyRequisitionPrintTemplate
                                items={items}
                                instituteName={instName}
                                instituteAddress={instAddress}
                                institutePhone={instPhone}
                                indentNumber={indentNumber}
                                department={deptName}
                                remark={savedRemarks}
                                name={createdByName}
                            />
                        </div>
                    );
                })}
            </>
        );

        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 1000);
    };

    const handleConfirmPrint = () => {
        setOpenPrintDialog(false);

        const printWindow = window.open('', '', 'height=800,width=800');
        printWindow.document.write('<html><head><title>Print PR</title>');
        printWindow.document.write('</head><body><div id="print-root"></div></body></html>');
        printWindow.document.close();

        const root = createRoot(printWindow.document.getElementById('print-root'));

        // Determine what to print: Single Request or Cart
        const itemsToPrint = requestToPrint ? null : cart;

        // createdByName
        const createdByName = global1.name || localStorage.getItem('name') || global1.user || 'Unknown';

        root.render(
            <PRTemplate2
                requestData={requestToPrint || {}}
                items={itemsToPrint}
                prNumber={printConfig.prNumber}
                instituteName={prConfigData.institutionname}
                instituteAddress={prConfigData.address}
                institutePhone={prConfigData.phone}
                createdByName={createdByName}
                prRemarks={requestToPrint?.prRemarks || prRemarks}
            />
        );

        setTimeout(() => {
            printWindow.focus();
            printWindow.print();

            // If we printed the cart, clear it now
            if (!requestToPrint && cart.length > 0) {
                setCart([]);
            }
        }, 1000);
    };

    // --- Columns ---
    // Dynamic Columns
    const generateColumns = (data, context) => {
        if (!data || data.length === 0) return [];
        const keys = Object.keys(data[0]);
        const cols = keys
            .filter(key => key !== '_id' && key !== 'colid' && key !== 'id' && key !== '__v')
            .map(key => {
                const colDef = {
                    field: key,
                    headerName: key.charAt(0).toUpperCase() + key.slice(1),
                    width: 150
                };

                if (key.toLowerCase().includes('date')) {
                    colDef.valueFormatter = (params) => {
                        if (!params.value) return 'N/A';
                        const date = new Date(params.value);
                        return isNaN(date.getTime()) ? params.value : date.toLocaleString('en-GB');
                    };
                }

                if (key === 'reqstatus' || key === 'status') {
                    colDef.renderCell = (params) => (
                        <Box sx={{ color: params.value === 'Pending' ? 'orange' : 'green', border: '1px solid', borderRadius: 1, px: 1 }}>
                            {params.value}
                        </Box>
                    );
                }

                return colDef;
            });

        if (context === 'requests') {
            cols.push({
                field: 'actions',
                headerName: 'Actions',
                width: 350,
                renderCell: (params) => (
                    <Box>
                        <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => handleOpenAllot(params.row)}
                            sx={{ mr: 1, display: params.row.reqstatus === 'Pending' ? 'inline-flex' : 'none' }}
                        >
                            Allot
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            onClick={() => handleRequestPurchase(params.row)}
                            sx={{ mr: 1, display: params.row.reqstatus === 'Pending' ? 'inline-flex' : 'none' }}
                        >
                            Request Purchase
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            color="secondary"
                            onClick={() => handlePrintPR(params.row)}
                            disabled={params.row.reqstatus !== 'Purchase Requested'}
                            sx={{ display: params.row.reqstatus === 'Purchase Requested' ? 'inline-flex' : 'none', mr: 1 }}
                        >
                            Print PR
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            color="info"
                            onClick={() => handlePrintIndent(params.row)}
                        >
                            Print Indent
                        </Button>
                    </Box>
                )
            });
        }

        return cols;
    };



    const columns = [
        { field: 'itemname', headerName: 'Item Name', width: 200 },
        { field: 'quantity', headerName: 'Quantity', width: 100 },
        { field: 'storename', headerName: 'Store', width: 150 },
        { field: 'departmentname', headerName: 'Department', width: 150 },
        { field: 'reqdate', headerName: 'Date', width: 200, valueFormatter: (params) => { const val = params?.value || params; return val ? new Date(val).toLocaleString('en-GB') : ''; } },
        { field: 'remarks', headerName: 'Remarks', width: 200 },
        { field: 'reqstatus', headerName: 'Status', width: 150 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 300,
            renderCell: (params) => (
                <Box>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={() => handleOpenAllot(params.row)}
                        sx={{ mr: 1 }}
                    >
                        Approve / Allot
                    </Button>
                    <Button
                        variant="outlined"
                        size="small"
                        color="secondary"
                        onClick={() => handlePrintPR(params.row)}
                        sx={{ mr: 1 }}
                    >
                        Print PR
                    </Button>
                    <Button
                        variant="outlined"
                        size="small"
                        color="info"
                        onClick={() => handlePrintIndent(params.row)}
                    >
                        Print Indent
                    </Button>
                </Box>
            )
        }
    ];

    return (
        <Box p={3}>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
                <Tab label="Requests" />
                <Tab label="Inventory & Stock" />
                <Tab label="Create PR" />
                <Tab label="PR History" />
                <Tab label="Local Purchases (Cash)" />
                <Tab label="Configuration" />
                <Tab label="GRN" />
            </Tabs>

            {tabValue === 0 && (
                <Box>
                    <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Typography variant="h6">Filter By Status:</Typography>
                        <Select
                            size="small"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            sx={{ minWidth: 200 }}
                        >
                            <MenuItem value="All">All Items (Not Rejected)</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Not Approved">Not Approved</MenuItem>
                            <MenuItem value="Indent Created">Indent Created</MenuItem>
                            <MenuItem value="HOI Approved">HOI Approved</MenuItem>
                            <MenuItem value="Purchase Requested">Purchase Requested</MenuItem>
                            <MenuItem value="Approved">Approved</MenuItem>
                        </Select>
                        <Button variant="contained" onClick={fetchRequests} size="small">Refresh</Button>
                        {selectedRequests.length > 0 && (
                            <Button
                                variant="contained"
                                color="secondary"
                                size="small"
                                onClick={handlePrintSelectedRequests}
                            >
                                Print Selected ({selectedRequests.length})
                            </Button>
                        )}
                    </Box>
                    <Box sx={{ height: 600, width: '100%' }}>
                        <DataGrid
                            rows={requests}
                            columns={columns}
                            pageSizeOptions={[10, 25, 50]}
                            checkboxSelection
                            onRowSelectionModelChange={(newSelection) => setSelectedRequests(newSelection)}
                            rowSelectionModel={selectedRequests}
                            disableRowSelectionOnClick
                        />
                    </Box>
                </Box>
            )}

            {tabValue === 1 && (
                <Box>
                    <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={bulkLoading}>
                        <Box sx={{ textAlign: 'center' }}>
                            <CircularProgress color="inherit" />
                            <Typography sx={{ mt: 2 }}>{bulkMessage}</Typography>
                        </Box>
                    </Backdrop>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', color: '#1a237e' }}>Store Manager Dashboard</Typography>

                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <Button variant="contained" color="primary" onClick={() => window.location.href = '/local-purchase'}>
                            New Local Purchase (LPO/Memo)
                        </Button>
                        <Button variant="contained" color="secondary" onClick={() => window.location.href = '/local-grn'}>
                            Process Local GRN (Gate Pass)
                        </Button>
                    </Box>

                    <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleDownloadTemplate}>
                            Download Template
                        </Button>
                        <Button variant="outlined" component="label" startIcon={<UploadIcon />}>
                            Bulk Upload
                            <input type="file" hidden accept=".xlsx,.xls" onChange={handleBulkFileUpload} />
                        </Button>
                        {bulkParsedData.length > 0 && (
                            <Button variant="contained" color="secondary" onClick={handleBulkSubmit}>
                                Confirm Bulk Upload ({bulkParsedData.length})
                            </Button>
                        )}
                        <Button variant="contained" onClick={() => setOpenAddStockModal(true)}>
                            Add Stock
                        </Button>
                    </Box>
                    <Box sx={{ height: 600, width: '100%' }}>
                        <DataGrid
                            rows={inventory}
                            columns={[
                                { field: 'itemname', headerName: 'Item Name', width: 200 },
                                { field: 'category', headerName: 'Category', width: 150 },
                                { field: 'type', headerName: 'Type', width: 120 },
                                { field: 'itemcode', headerName: 'Item Code', width: 130 },
                                { field: 'quantity', headerName: 'Quantity', width: 110 },
                                { field: 'storename', headerName: 'Store', width: 180 },
                                { field: 'status', headerName: 'Status', width: 120 },
                                {
                                    field: 'updatedate',
                                    headerName: 'Last Updated',
                                    width: 160,
                                    valueFormatter: (params) => {
                                        const val = params.value;
                                        if (!val) return 'N/A';
                                        const date = new Date(val);
                                        return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString('en-GB');
                                    }
                                },
                                {
                                    field: 'actions',
                                    headerName: 'Actions',
                                    width: 180,
                                    sortable: false,
                                    renderCell: (params) => (
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="primary"
                                                onClick={() => {
                                                    setEditStockItem({ ...params.row });
                                                    setOpenEditStockModal(true);
                                                }}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                onClick={() => handleDeleteStockItem(params.row._id)}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    )
                                }
                            ]}
                            pageSizeOptions={[10, 25, 50]}
                        />
                    </Box>
                </Box>
            )}

            {/* Configuration Tab */}
            {tabValue === 5 && (
                <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, p: 3, border: '1px solid #ccc', borderRadius: 2 }}>
                    <Typography variant="h6" gutterBottom>PR Print Configuration</Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Select Store for Configuration</InputLabel>
                                <Select
                                    value={selectedStoreForConfig}
                                    onChange={(e) => handleStoreConfigChange(e.target.value)}
                                    label="Select Store for Configuration"
                                >
                                    <MenuItem value="global">Global (Default)</MenuItem>
                                    {stores.map(store => (
                                        <MenuItem key={store._id} value={store._id}>{store.storename}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Institution Name"
                                fullWidth
                                value={prConfigData.institutionname}
                                onChange={(e) => setPrConfigData({ ...prConfigData, institutionname: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Address"
                                fullWidth
                                value={prConfigData.address}
                                onChange={(e) => setPrConfigData({ ...prConfigData, address: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Phone"
                                fullWidth
                                value={prConfigData.phone}
                                onChange={(e) => setPrConfigData({ ...prConfigData, phone: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="PR Short Code (e.g., PU)"
                                fullWidth
                                value={prConfigData.prshort}
                                onChange={(e) => setPrConfigData({ ...prConfigData, prshort: e.target.value })}
                                helperText="This code will be prefixed to generated PR Numbers. (Default: PU)"
                            />
                        </Grid>
                        <Grid item xs={12} sx={{ textAlign: 'right' }}>
                            <Button variant="contained" onClick={handleSaveConfig}>
                                Save Configuration
                            </Button>
                        </Grid>
                    </Grid>
                </Box >
            )}

            {
                tabValue === 2 && (
                    <Box p={3}>
                        {/* ... (Create PR Tab content) ... */}
                        <Typography variant="h6" gutterBottom>
                            {editPRNumber ? `Add Items to PR: ${editPRNumber}` : 'Create New Purchase Requisition'}
                        </Typography>

                        {/* Banner when editing an existing PR */}
                        {editPRNumber && (
                            <Paper sx={{ p: 2, mb: 3, bgcolor: '#e3f2fd', border: '1px solid #90caf9', borderRadius: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#1565c0' }}>
                                    📝 You are adding items to existing PR: {editPRNumber}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#1976d2', mt: 0.5 }}>
                                    Add items below and click "Add Items to PR & Print" to append them to this PR.
                                </Typography>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    sx={{ mt: 1 }}
                                    onClick={() => { setEditPRNumber(''); setCart([]); setExistingPRItems([]); }}
                                >
                                    Cancel - Create New PR Instead
                                </Button>
                            </Paper>
                        )}

                        {/* Existing Items Table (shown when editing a PR) */}
                        {editPRNumber && existingPRItems.length > 0 && (
                            <Paper sx={{ p: 2, mb: 3, border: '1px solid #c8e6c9', bgcolor: '#f1f8e9' }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1, color: '#2e7d32' }}>
                                    ✅ Existing Items in PR: {editPRNumber} ({existingPRItems.length} items)
                                </Typography>
                                <Box sx={{ height: 280, width: '100%' }}>
                                    <DataGrid
                                        rows={existingPRItems}
                                        columns={[
                                            { field: 'itemname', headerName: 'Item Name', width: 200 },
                                            { field: 'quantity', headerName: 'Qty', width: 80 },
                                            { field: 'make', headerName: 'Make/Size', width: 120 },
                                            { field: 'store', headerName: 'Store', width: 120 },
                                            { field: 'remarks', headerName: 'Remarks', width: 150 },
                                            { field: 'reqstatus', headerName: 'Status', width: 120 },
                                            {
                                                field: 'existingActions',
                                                headerName: 'Actions',
                                                width: 180,
                                                renderCell: (params) => (
                                                    <Box>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="primary"
                                                            sx={{ mr: 1 }}
                                                            onClick={() => handleEditExistingPRItem(params.row)}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="error"
                                                            onClick={() => handleDeleteExistingPRItem(params.row)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </Box>
                                                )
                                            }
                                        ]}
                                        pageSizeOptions={[5, 10]}
                                        disableRowSelectionOnClick
                                        density="compact"
                                        sx={{
                                            '& .MuiDataGrid-row': { bgcolor: '#ffffff' },
                                        }}
                                    />
                                </Box>
                            </Paper>
                        )}

                        {/* Input Section */}
                        {/* ... existing input section ... */}
                        <Paper sx={{ p: 2, mb: 3 }}>
                            <Grid container spacing={2} alignItems="center">
                                <Grid item xs={12} md={2}>
                                    <Autocomplete
                                        options={stores}
                                        getOptionLabel={(option) => option.storename || ""}
                                        value={stores.find(s => s._id === selectedStoreIdForPR) || null}
                                        onChange={(e, val) => setSelectedStoreIdForPR(val ? val._id : '')}
                                        renderInput={(params) => <TextField {...params} label="Select Store" size="small" />}
                                    />
                                </Grid>
                                <Grid item xs={12} md={2}>
                                    <Autocomplete
                                        options={apiCategories.length > 0 ? apiCategories : [...new Set(allItems.map(i => i.category || '').filter(Boolean))]}
                                        value={createPrCategory}
                                        onOpen={fetchCategories}
                                        onChange={(e, val) => {
                                            setCreatePrCategory(val || '');
                                            setCreatePrType('');
                                            setCreatePrItem(null);
                                            setCreatePrUnit('');
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Category" size="small" />}
                                    />
                                </Grid>
                                <Grid item xs={12} md={2}>
                                    <Autocomplete
                                        options={apiTypes.length > 0 ? apiTypes : [...new Set(allItems.filter(i => !createPrCategory || i.category === createPrCategory).map(i => i.itemtype || '').filter(Boolean))]}
                                        value={createPrType}
                                        onOpen={fetchTypes}
                                        onChange={(e, val) => {
                                            setCreatePrType(val || '');
                                            setCreatePrItem(null);
                                            setCreatePrUnit('');
                                        }}
                                        disabled={!createPrCategory}
                                        renderInput={(params) => <TextField {...params} label="Type" size="small" />}
                                    />
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Autocomplete
                                        options={allItems.filter(i =>
                                            (!createPrCategory || (i.category || '') === createPrCategory) &&
                                            (!createPrType || (i.itemtype || '') === createPrType)
                                        )}
                                        getOptionLabel={(option) => option.itemname || ""}
                                        value={createPrItem}
                                        onChange={(e, val) => {
                                            setCreatePrItem(val);
                                            setCreatePrUnit(val?.unit || '');
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Select Item" size="small" />}
                                    />
                                </Grid>
                                <Grid item xs={12} md={2}>
                                    <Autocomplete
                                        options={apiUnits}
                                        value={createPrUnit}
                                        onOpen={fetchUnits}
                                        onChange={(e, val) => {
                                            setCreatePrUnit(val || '');
                                        }}
                                        renderInput={(params) => <TextField {...params} label="Unit" size="small" />}
                                    />
                                </Grid>
                                <Grid item xs={12} md={1.5}>
                                    <TextField
                                        label="Quantity"
                                        type="number"
                                        size="small"
                                        fullWidth
                                        value={createPrQty}
                                        onChange={(e) => setCreatePrQty(e.target.value)}
                                    />
                                </Grid>
                            </Grid>
                            <Grid container spacing={2} alignItems="center" sx={{ mt: 1 }}>
                                <Grid item xs={12} md={2}>
                                    <TextField
                                        label="Make/Size"
                                        size="small"
                                        fullWidth
                                        value={createPrMake}
                                        onChange={(e) => setCreatePrMake(e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <TextField
                                        label="Item Remarks"
                                        size="small"
                                        fullWidth
                                        value={createPrRemarks}
                                        onChange={(e) => setCreatePrRemarks(e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={12} md={1.5}>
                                    <Button
                                        variant="contained"
                                        onClick={handleAddToCart}
                                        disabled={!createPrItem || !createPrQty || !createPrUnit}
                                        fullWidth
                                    >
                                        Add
                                    </Button>
                                </Grid>
                            </Grid>
                        </Paper>

                        {/* Budget Info Display Removed */}

                        {/* Cart Table */}
                        <Box sx={{ height: 300, width: '100%', mb: 2 }}>
                            <DataGrid
                                rows={cart.map((item, index) => ({ ...item, id: index }))}
                                columns={[
                                    { field: 'itemname', headerName: 'Item Name', width: 200 },
                                    { field: 'quantity', headerName: 'Quantity', width: 80 },
                                    { field: 'unit', headerName: 'Unit', width: 80 },
                                    { field: 'make', headerName: 'Make/Size', width: 120 },
                                    { field: 'remarks', headerName: 'Remarks', width: 150 },
                                    { field: 'storename', headerName: 'Store', width: 150 },
                                    {
                                        field: 'actions',
                                        headerName: 'Actions',
                                        width: 150,
                                        renderCell: (params) => (
                                            <Button
                                                size="small"
                                                color="error"
                                                onClick={() => setCart(prev => prev.filter((_, i) => i !== params.id))}
                                            >
                                                Remove
                                            </Button>
                                        )
                                    }
                                ]}
                                pageSizeOptions={[5, 10]}
                                disableRowSelectionOnClick
                            />
                        </Box>

                        {/* PR-Level Remarks */}
                        <Paper sx={{ p: 2, mb: 2, bgcolor: '#fff8e1', border: '1px solid #ffe082', borderRadius: 1 }}>
                            <TextField
                                label="PR Remarks (printed on PR)"
                                fullWidth
                                multiline
                                rows={2}
                                value={prRemarks}
                                onChange={(e) => setPrRemarks(e.target.value)}
                                placeholder="Enter any overall remarks for this PR..."
                                size="small"
                            />
                        </Paper>

                        {/* Generate Button */}
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                size="large"
                                color="secondary"
                                disabled={cart.length === 0}
                                onClick={handleGeneratePR}
                            >
                                {editPRNumber ? 'Add Items to PR & Print' : 'Generate PR & Print'}
                            </Button>
                        </Box>
                    </Box>
                )
            }

            {
                tabValue === 3 && (
                    <Box sx={{ height: 700, width: '100%', p: 3 }}>
                        <Typography variant="h6" gutterBottom>PR History (Sent to Purchase Cell)</Typography>

                        {/* PR Number Select & Print Section */}
                        <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                <FormControl sx={{ minWidth: 250 }} size="small">
                                    <InputLabel>Select PR Number to Print</InputLabel>
                                    <Select
                                        value={selectedPRForPrint}
                                        label="Select PR Number to Print"
                                        onChange={(e) => setSelectedPRForPrint(e.target.value)}
                                    >
                                        <MenuItem value=""><em>-- Select PR --</em></MenuItem>
                                        {[...new Set(history.map(h => h.prnumber).filter(Boolean))].sort().map(pr => (
                                            <MenuItem key={pr} value={pr}>{pr} ({history.filter(h => h.prnumber === pr).length} items)</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    onClick={handlePrintSelectedPR}
                                    disabled={!selectedPRForPrint}
                                >
                                    🖨️ Print Selected PR
                                </Button>
                                <Box sx={{ flexGrow: 1 }} />
                                <Button onClick={fetchHistory} variant="outlined" size="small">Refresh</Button>
                            </Box>
                        </Paper>

                        <DataGrid
                            rows={history}
                            columns={[
                                { field: 'prnumber', headerName: 'PR Number', width: 200 },
                                { field: 'reqdate', headerName: 'Date', width: 200, valueFormatter: (params) => new Date(params.value).toLocaleString('en-GB') },
                                { field: 'itemname', headerName: 'Item', width: 200 },
                                { field: 'quantity', headerName: 'Qty', width: 100 },
                                { field: 'store', headerName: 'Store', width: 150 },
                                { field: 'remarks', headerName: 'Remarks', width: 200 },
                                { field: 'reqstatus', headerName: 'Status', width: 150 },
                                { field: 'holdreason', headerName: 'Hold Reason', width: 200 },
                                { field: 'rejectreason', headerName: 'Reject Reason', width: 200 },
                                {
                                    field: 'actions',
                                    headerName: 'Actions',
                                    width: 350,
                                    renderCell: (params) => (
                                        <Box>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                onClick={() => handleReprint(params.row.prnumber)}
                                                sx={{ mr: 1 }}
                                            >
                                                Reprint
                                            </Button>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                color="primary"
                                                sx={{ mr: 1 }}
                                                onClick={() => handleEditHistory(params.row)}
                                                disabled={params.row.reqstatus !== 'Pending' && params.row.reqstatus !== 'Rejected' && params.row.reqstatus !== 'Hold'}
                                            >
                                                Edit / Add Items
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                color="error"
                                                onClick={async () => {
                                                    if (!window.confirm("Are you sure you want to delete this PR? This action cannot be undone.")) return;
                                                    try {
                                                        await ep1.get(`/api/v2/deletestorerequisationds2?id=${params.row._id}`);
                                                        alert("PR Deleted Successfully");
                                                        fetchHistory();
                                                    } catch (error) {
                                                        console.error("Error deleting PR:", error);
                                                        alert("Failed to delete PR");
                                                    }
                                                }}
                                                disabled={params.row.reqstatus !== 'Pending' && params.row.reqstatus !== 'Rejected' && params.row.reqstatus !== 'Hold'}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    )
                                }
                            ]}
                            pageSizeOptions={[10, 25, 50]}
                            disableRowSelectionOnClick
                            initialState={{
                                sorting: {
                                    sortModel: [{ field: 'reqdate', sort: 'desc' }],
                                },
                            }}
                        />
                    </Box>
                )
            }

            {/* Local Purchases Tab Rewrite */}
            {tabValue === 4 && (
                <Box sx={{ maxWidth: 1000, mx: 'auto', mt: 4, p: 3, border: '1px solid #ccc', borderRadius: 2 }}>
                    <Typography variant="h5" gutterBottom>Local Store Purchases</Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                        <Box sx={{ minWidth: 300 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Select Store</InputLabel>
                                <Select
                                    value={selectedStoreForLocalPurchase?._id || ''}
                                    label="Select Store"
                                    onChange={(e) => {
                                        const store = stores.find(s => s._id === e.target.value);
                                        setSelectedStoreForLocalPurchase(store);
                                        fetchCashBalanceAndBudgets(e.target.value);
                                    }}
                                >
                                    {stores.map(s => (
                                        <MenuItem key={s._id} value={s._id}>
                                            {s.storename || s.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>
                    </Box>

                    <Paper sx={{ mb: 3 }}>
                        <Tabs
                            value={localPurchaseSubTab}
                            onChange={(e, val) => setLocalPurchaseSubTab(val)}
                            textColor="secondary"
                            indicatorColor="secondary"
                        >
                            <Tab label="1. Create Local PO" />
                            <Tab label="2. Update Actual Amount" />
                            <Tab label="3. Local GRN" />
                        </Tabs>
                    </Paper>

                    {/* SUB-TAB 0: Create LPO */}
                    {localPurchaseSubTab === 0 && (
                        <Box>
                            {/* PO Header Info */}
                            <Paper sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa', border: '1px solid #e0e0e0' }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>1. Order Information</Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={4}>
                                        <TextField
                                            label="Vendor / Shop Name"
                                            fullWidth
                                            size="small"
                                            value={localPoVendor}
                                            onChange={(e) => setLocalPoVendor(e.target.value)}
                                            placeholder="Enter vendor details"
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <Autocomplete
                                            options={apiCategories.length > 0 ? apiCategories : [...new Set(allItems.map(i => i.category || '').filter(Boolean))]}
                                            value={localPoCategory}
                                            onOpen={fetchCategories}
                                            onChange={(e, val) => {
                                                setLocalPoCategory(val || '');
                                                setLocalPoType('');
                                                setLocalPoItem(null);
                                            }}
                                            renderInput={(params) => <TextField {...params} label="Category" size="small" />}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <Autocomplete
                                            options={apiTypes.length > 0 ? apiTypes : [...new Set(allItems.filter(i => !localPoCategory || i.category === localPoCategory).map(i => i.itemtype || '').filter(Boolean))]}
                                            value={localPoType}
                                            onOpen={fetchTypes}
                                            onChange={(e, val) => {
                                                setLocalPoType(val || '');
                                                setLocalPoItem(null);
                                            }}
                                            disabled={!localPoCategory}
                                            renderInput={(params) => <TextField {...params} label="Type" size="small" />}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <FormControl fullWidth size="small">
                                            <InputLabel>Order Type</InputLabel>
                                            <Select
                                                value={localOrderType}
                                                label="Order Type"
                                                onChange={(e) => setLocalOrderType(e.target.value)}
                                            >
                                                <MenuItem value="LPO">Local Purchase Order (LPO)</MenuItem>
                                                <MenuItem value="Cash Memo">Cash Memo</MenuItem>
                                                <MenuItem value="Imprest">Imprest</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} md={12}>
                                        <TextField
                                            label="PO Remarks"
                                            fullWidth
                                            size="small"
                                            value={localPoRemarks}
                                            onChange={(e) => setLocalPoRemarks(e.target.value)}
                                        />
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Add Item Form */}
                            <Paper sx={{ p: 2, mb: 3, border: '1px solid #e0e0e0' }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>2. Add Items to PO</Typography>
                                <Grid container spacing={2} alignItems="center">
                                    <Grid item xs={12} md={4}>
                                        <Autocomplete
                                            options={allItems.filter(i =>
                                                (!localPoCategory || (i.category || '') === localPoCategory) &&
                                                (!localPoType || (i.itemtype || '') === localPoType)
                                            )}
                                            getOptionLabel={(option) => option.itemname || ""}
                                            value={localPoItem}
                                            onChange={(e, val) => {
                                                setLocalPoItem(val);
                                                setLocalPoUnit(val?.unit || '');
                                            }}
                                            renderInput={(params) => <TextField {...params} label="Select Item" size="small" />}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <TextField
                                            label="Qty"
                                            fullWidth
                                            size="small"
                                            type="number"
                                            value={localPoQty}
                                            onChange={(e) => setLocalPoQty(e.target.value)}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <TextField
                                            label="Unit"
                                            fullWidth
                                            size="small"
                                            value={localPoUnit}
                                            disabled
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <TextField
                                            label="Make / Size"
                                            fullWidth
                                            size="small"
                                            value={localPoMake}
                                            onChange={(e) => setLocalPoMake(e.target.value)}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <TextField
                                            label="Approx Amount (₹)"
                                            fullWidth
                                            size="small"
                                            type="number"
                                            value={localPoApproxAmount}
                                            onChange={(e) => setLocalPoApproxAmount(e.target.value)}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            fullWidth
                                            onClick={handleAddToLocalCart}
                                            startIcon={<AddIcon />}
                                            sx={{ height: 40 }}
                                        >
                                            Add
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Cart Table */}
                            {localCart.length > 0 && (
                                <Paper sx={{ p: 2, mb: 3, border: '1px solid #4caf50' }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'success.main' }}>3. Review Items ({localCart.length})</Typography>
                                    <TableContainer>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: '#f1f8e9' }}>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Item Name</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Make</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Qty</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Unit</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Approx Amt</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {localCart.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell>{item.itemName}</TableCell>
                                                        <TableCell>{item.make}</TableCell>
                                                        <TableCell>{item.qty}</TableCell>
                                                        <TableCell>{item.unit}</TableCell>
                                                        <TableCell>₹{item.approxAmount}</TableCell>
                                                        <TableCell>
                                                            <IconButton size="small" color="error" onClick={() => handleRemoveFromLocalCart(item.id)}>
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow sx={{ fontWeight: 'bold', bgcolor: '#f9f9f9' }}>
                                                    <TableCell colSpan={3}>Total PO Value</TableCell>
                                                    <TableCell sx={{ color: 'success.main', fontWeight: 'bold' }}>
                                                        ₹{localCart.reduce((acc, curr) => acc + curr.approxAmount, 0)}
                                                    </TableCell>
                                                    <TableCell />
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </TableContainer>

                                    <Button
                                        variant="contained"
                                        color="success"
                                        onClick={handleLocalPurchase}
                                        fullWidth
                                        size="large"
                                        sx={{ mt: 3, height: 50, fontWeight: 'bold' }}
                                    >
                                        Create Local Purchase Order
                                    </Button>
                                </Paper>
                            )}

                            {/* LPO Tracking with Print Options */}
                            <Box sx={{ mt: 4 }}>
                                <Typography variant="h6" mb={2}>LPO Tracking & Printing</Typography>

                                {/* LPO Number Select & Print Section */}
                                <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                        <FormControl sx={{ minWidth: 250 }} size="small">
                                            <InputLabel>Select LPO to Print</InputLabel>
                                            <Select
                                                value={printPoData?.poid || ''}
                                                label="Select LPO to Print"
                                                onChange={(e) => {
                                                    const po = localPurchaseHistory.find(h => h.poid === e.target.value);
                                                    if (po) handlePrintLocalPO(po);
                                                }}
                                            >
                                                <MenuItem value=""><em>-- Select PO --</em></MenuItem>
                                                {localPurchaseHistory.map(po => (
                                                    <MenuItem key={po.poid} value={po.poid}>{po.poid} - {po.vendorname || po.vendor}</MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                        <Box sx={{ flexGrow: 1 }} />
                                        <Button onClick={fetchLocalPurchaseHistory} variant="outlined" size="small">Refresh</Button>
                                    </Box>
                                </Paper>

                                <Box sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={localPurchaseHistory}
                                        columns={[
                                            { field: 'poid', headerName: 'LPO No', width: 150 },
                                            { field: 'vendorname', headerName: 'Vendor', width: 180, valueGetter: (p) => p.row.vendorname || p.row.vendor || '' },
                                            { field: 'price', headerName: 'Approx (₹)', width: 110 },
                                            { field: 'actualAmount', headerName: 'Actual (₹)', width: 110 },
                                            {
                                                field: 'postatus', headerName: 'Status', width: 150,
                                                renderCell: (params) => (
                                                    <Typography variant="body2" color={params.value === 'Pending Approval' ? 'warning.main' : 'success.main'}>
                                                        {params.value}
                                                    </Typography>
                                                )
                                            },
                                            { field: 'localOrderType', headerName: 'Order Type', width: 130 },
                                            { field: 'createdAt', headerName: 'Date', width: 200, valueFormatter: (params) => new Date(params.value).toLocaleString('en-GB') },
                                            {
                                                field: 'actions', headerName: 'Actions', width: 120,
                                                renderCell: (params) => (
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => handlePrintLocalPO(params.row)}
                                                    >
                                                        Print
                                                    </Button>
                                                )
                                            }
                                        ]}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {/* SUB-TAB 1: Update Actual Amount */}
                    {localPurchaseSubTab === 1 && (
                        <Box>
                            <Typography variant="body1" mb={2}>Select an approved LPO to input the final actual amount spent.</Typography>

                            {updateActualPO ? (
                                <Paper sx={{ p: 3, mb: 3 }}>
                                    <Typography variant="h6">Update Total for {updateActualPO.poid}</Typography>
                                    <Typography variant="body2" mb={2}>Vendor: {updateActualPO.vendorname} | Approx: ₹{updateActualPO.price}</Typography>

                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth
                                                type="number"
                                                label="New Actual Amount (₹)"
                                                value={newActualAmount}
                                                onChange={(e) => setNewActualAmount(e.target.value)}
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Button variant="contained" color="primary" onClick={handleUpdateActualAmount}>Submit Actual</Button>
                                            <Button variant="outlined" onClick={() => setUpdateActualPO(null)}>Cancel</Button>
                                        </Grid>
                                    </Grid>
                                </Paper>
                            ) : null}

                            <Box sx={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={localPurchaseHistory.filter(po => po.postatus === 'Auto Approved' || po.postatus === 'Approved')}
                                    columns={[
                                        { field: 'poid', headerName: 'LPO No', width: 140 },
                                        { field: 'vendorname', headerName: 'Vendor', width: 200, valueGetter: (p) => p.row.vendorname || p.row.vendor || 'N/A' },
                                        { field: 'price', headerName: 'Approx Amt (₹)', width: 150 },
                                        { field: 'actualAmount', headerName: 'Actual Amt (₹)', width: 150 },
                                        { field: 'localOrderType', headerName: 'Type', width: 120 },
                                        {
                                            field: 'actions', headerName: 'Action', width: 150, renderCell: (params) => (
                                                <Button size="small" variant="contained" onClick={() => {
                                                    setUpdateActualPO(params.row);
                                                    setNewActualAmount(params.row.actualAmount > 0 ? params.row.actualAmount : '');
                                                }}>Update Actual</Button>
                                            )
                                        }
                                    ]}
                                />
                            </Box>
                        </Box>
                    )}

                    {/* SUB-TAB 2: Local GRN */}
                    {localPurchaseSubTab === 2 && (
                        <Box>
                            <Typography variant="body1" mb={2}>Create GRN for delivered Local Purchases. Items will be sent to Quality Check before adding to stock.</Typography>

                            {/* PO Selection Dropdown for GRN */}
                            <Paper sx={{ p: 2, mb: 3, bgcolor: '#f1f8e9', border: '1px solid #c5e1a5' }}>
                                <Grid container spacing={2} alignItems="center">
                                    <Grid item xs={12} md={6}>
                                        <FormControl fullWidth size="small">
                                            <InputLabel>Select LPO Number to Create GRN</InputLabel>
                                            <Select
                                                value=""
                                                label="Select LPO Number to Create GRN"
                                                onChange={(e) => {
                                                    const po = localPurchaseHistory.find(p => p.poid === e.target.value);
                                                    if (po) handleOpenLocalGRN(po);
                                                }}
                                            >
                                                {localPurchaseHistory
                                                    .filter(po => po.postatus === 'Auto Approved' || po.postatus === 'Approved')
                                                    .map(po => (
                                                        <MenuItem key={po._id} value={po.poid}>
                                                            {po.poid} - {po.vendorname || po.vendor} (₹{po.price})
                                                        </MenuItem>
                                                    ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="text.secondary">
                                            Quickly find and select a PO to generate its Goods Receipt Note (GRN).
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Paper>

                            <Box sx={{ height: 350, width: '100%', mb: 2 }}>
                                <DataGrid
                                    rows={localPurchaseHistory.filter(po => (po.postatus === 'Auto Approved' || po.postatus === 'Approved'))}
                                    columns={[
                                        { field: 'poid', headerName: 'LPO No', width: 140 },
                                        { field: 'vendorname', headerName: 'Vendor', width: 200, valueGetter: (p) => p.row.vendorname || p.row.vendor || 'N/A' },
                                        { field: 'status', headerName: 'Status', width: 150, valueGetter: () => 'Awaiting GRN' },
                                        {
                                            field: 'actions', headerName: 'Action', width: 150, renderCell: (params) => (
                                                <Button size="small" color="secondary" variant="contained" onClick={() => handleOpenLocalGRN(params.row)}>
                                                    Create GRN
                                                </Button>
                                            )
                                        }
                                    ]}
                                />
                            </Box>

                            <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>Created Local GRNs</Typography>
                            <Box sx={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={completedLocalGRNs}
                                    columns={[
                                        { field: 'grnNo', headerName: 'GRN No', width: 160 },
                                        { field: 'lpoId', headerName: 'LPO No', width: 140 },
                                        { field: 'vendorName', headerName: 'Vendor', width: 140 },
                                        { field: 'receivedBy', headerName: 'Received By', width: 140 },
                                        { field: 'status', headerName: 'Status', width: 130 },
                                        {
                                            field: 'grnDate',
                                            headerName: 'Date',
                                            width: 120,
                                            valueFormatter: (params) => {
                                                const val = params.value;
                                                if (!val) return 'N/A';
                                                const date = new Date(val);
                                                return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString('en-GB');
                                            }
                                        },
                                        {
                                            field: 'actions',
                                            headerName: 'Actions',
                                            width: 130,
                                            renderCell: (params) => (
                                                <Button size="small" variant="outlined" onClick={() => handlePrintLocalGRN(params.row)}>
                                                    Print GRN
                                                </Button>
                                            )
                                        }
                                    ]}
                                    pageSizeOptions={[10, 25, 50]}
                                />
                            </Box>
                        </Box>
                    )}
                </Box>
            )}

            {/* Allotment Modal */}
            <Dialog open={openAllotModal} onClose={() => setOpenAllotModal(false)}>
                <DialogTitle>Allot Item: {selectedRequest?.itemname}</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <Typography><strong>Requested Qty:</strong> {selectedRequest?.quantity}</Typography>
                        <Typography><strong>Current Stock:</strong> {currentStock}</Typography>

                        <TextField
                            label="Allot Quantity"
                            type="number"
                            fullWidth
                            sx={{ mt: 2 }}
                            value={allotQty}
                            onChange={(e) => setAllotQty(e.target.value)}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAllotModal(false)}>Cancel</Button>
                    <Button variant="contained" onClick={submitAllotment}>Confirm Allotment</Button>
                </DialogActions>
            </Dialog>

            {/* Purchase Request Dialog */}
            <Dialog open={openPurchaseModal} onClose={() => setOpenPurchaseModal(false)}>
                <DialogTitle>Request Purchase from Purchase Cell</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <TextField
                        label="Quantity Needed"
                        fullWidth
                        type="number"
                        value={purchaseQty}
                        onChange={(e) => setPurchaseQty(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPurchaseModal(false)}>Cancel</Button>
                    <Button onClick={submitPurchaseRequest} variant="contained">Send Request</Button>
                </DialogActions>
            </Dialog>

            {/* Add Stock Dialog */}
            <Dialog open={openAddStockModal} onClose={() => setOpenAddStockModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Add Opening Stock</DialogTitle>
                <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Autocomplete
                        options={stores}
                        getOptionLabel={(option) => option.storename || ""}
                        value={stores.find(s => s._id === newStock.storeid) || null}
                        onChange={(event, newValue) => setNewStock({ ...newStock, storeid: newValue ? newValue._id : '' })}
                        renderInput={(params) => <TextField {...params} label="Select Store" />}
                    />
                    <Autocomplete
                        options={allItems}
                        getOptionLabel={(option) => option.itemname || ""}
                        value={allItems.find(i => i._id === newStock.itemid) || null}
                        onChange={(event, newValue) => setNewStock({ ...newStock, itemid: newValue ? newValue._id : '' })}
                        renderInput={(params) => <TextField {...params} label="Select Item" />}
                    />
                    <TextField
                        label="Quantity"
                        type="number"
                        value={newStock.quantity}
                        onChange={(e) => setNewStock({ ...newStock, quantity: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAddStockModal(false)}>Cancel</Button>
                    <Button onClick={handleAddStockSubmit} variant="contained">Add Stock</Button>
                </DialogActions>
            </Dialog>

            {/* ── Edit Stock Item Dialog ─────────────────────────────────── */}
            <Dialog open={openEditStockModal} onClose={() => setOpenEditStockModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Inventory Item</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                    {editStockItem && (
                        <>
                            <Typography variant="body1"><strong>Item:</strong> {editStockItem.itemname} ({editStockItem.itemcode})</Typography>
                            <Typography variant="body2" color="text.secondary"><strong>Store:</strong> {editStockItem.storename}</Typography>
                            <TextField
                                label="Quantity"
                                type="number"
                                fullWidth
                                value={editStockItem.quantity}
                                onChange={(e) => setEditStockItem({ ...editStockItem, quantity: e.target.value })}
                                sx={{ mt: 1 }}
                            />
                            <TextField
                                label="Status"
                                fullWidth
                                value={editStockItem.status || 'Available'}
                                onChange={(e) => setEditStockItem({ ...editStockItem, status: e.target.value })}
                                helperText="e.g. Available, Low Stock, Out of Stock"
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditStockModal(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveEditStock}>Save Changes</Button>
                </DialogActions>
            </Dialog>

            {/* ── Edit Local PO Dialog ──────────────────────────────────────── */}
            <Dialog open={openEditLocalPOModal} onClose={() => setOpenEditLocalPOModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Local Purchase Record</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                    {editLocalPO && (
                        <>
                            <Typography variant="body2" color="text.secondary"><strong>PO ID:</strong> {editLocalPO.poid}</Typography>
                            <TextField
                                label="Vendor / Shop Name"
                                fullWidth
                                value={editLocalPO.vendorname || ''}
                                onChange={(e) => setEditLocalPO({ ...editLocalPO, vendorname: e.target.value })}
                                sx={{ mt: 1 }}
                            />
                            <TextField
                                label="Amount Spent (₹)"
                                type="number"
                                fullWidth
                                value={editLocalPO.actualAmount || ''}
                                onChange={(e) => setEditLocalPO({ ...editLocalPO, actualAmount: e.target.value })}
                            />
                            <TextField
                                label="Status"
                                fullWidth
                                value={editLocalPO.postatus || 'Completed'}
                                onChange={(e) => setEditLocalPO({ ...editLocalPO, postatus: e.target.value })}
                                helperText="e.g. Completed, Cancelled"
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditLocalPOModal(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveEditLocalPO}>Save Changes</Button>
                </DialogActions>
            </Dialog>

            {/* ── GRN Tab ────────────────────────────────────────────────── */}
            {
                tabValue === 6 && (() => {
                    const fetchGatePasses = async () => {
                        try {
                            const res = await ep1.get(`/api/v2/getallgatewaypasses2?colid=${global1.colid}`);
                            const all = (res.data.data || []).filter(p => p.passType === 'Inward');
                            setGatePasses(all.map(p => ({ ...p, id: p._id })));
                        } catch (e) { console.error(e); }
                    };
                    const fetchGRNs = async () => {
                        try {
                            const res = await ep1.get(`/api/v2/getallgrnds2?colid=${global1.colid}`);
                            setCompletedGRNs((res.data.data || []).map(g => ({ ...g, id: g._id })));
                        } catch (e) { console.error(e); }
                    };
                    if (gatePasses.length === 0) fetchGatePasses();
                    if (completedGRNs.length === 0) fetchGRNs();

                    const handleOpenGRNModal = (pass) => {
                        setSelectedGatePass(pass);
                        setGrnRemarks('');
                        setGrnItems((pass.items || []).map(item => ({
                            ...item,
                            grnQuantity: item.deliveredQuantity
                        })));
                        setOpenGRNModal(true);
                    };

                    const handleSubmitGRN = async () => {
                        if (!selectedGatePass) return;
                        try {
                            await ep1.post('/api/v2/addgrnds2', {
                                gatePassNumber: selectedGatePass.passNumber,
                                poid: selectedGatePass.poid,
                                colid: global1.colid,
                                storeId: selectedGatePass.storeId || '',
                                storeName: selectedGatePass.storeName || '',
                                receivedBy: global1.name || global1.user,
                                items: grnItems,
                                remarks: grnRemarks,
                                billAmount: selectedGatePass.billAmount || 0,
                                user: global1.user
                            });
                            alert('GRN created successfully!');
                            setOpenGRNModal(false);
                            setGatePasses([]);
                            setCompletedGRNs([]);
                        } catch (err) {
                            alert('Failed to create GRN: ' + (err.response?.data?.error || err.message));
                        }
                    };

                    const handlePrintGRN = (grn) => {
                        const printWindow = window.open('', '', 'height=900,width=900');
                        printWindow.document.write('<html><head><title>GRN - ' + (grn.grnNo || '') + '</title></head><body><div id="grn-print-root"></div></body></html>');
                        printWindow.document.close();
                        const root = createRoot(printWindow.document.getElementById('grn-print-root'));
                        root.render(
                            <GRNTemplate2
                                poData={grn}
                                items={grn.items || []}
                                grnNumber={grn.grnNo}
                                instituteName={prConfigData.institutionname}
                                instituteAddress={prConfigData.address}
                                institutePhone={prConfigData.phone}
                                extraData={{
                                    gatePassNumber: grn.gatePassNumber,
                                    receivedBy: grn.receivedBy,
                                    vehicleNo: grn.vehicleNo,
                                    lrNo: grn.lrNo,
                                    dcInvoiceNo: grn.dcInvoiceNo,
                                    billAmount: grn.billAmount,
                                    remarks: grn.remarks
                                }}
                            />
                        );
                        setTimeout(() => { printWindow.focus(); printWindow.print(); }, 1000);
                    };

                    const openPassesFiltered = gatePasses.filter(p => p.status !== 'GRN Created');
                    const gpColumns = [
                        { field: 'passNumber', headerName: 'Pass No', width: 140 },
                        { field: 'poid', headerName: 'PO ID', width: 140 },
                        { field: 'vendorName', headerName: 'Vendor', width: 150 },
                        { field: 'vehicleNo', headerName: 'Vehicle', width: 110 },
                        { field: 'deliveryPersonName', headerName: 'Delivery Person', width: 140 },
                        { field: 'createdAt', headerName: 'Date', width: 200, valueFormatter: (params) => { const val = params.value; if (!val) return 'N/A'; const date = new Date(val); return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString('en-GB'); } },
                        { field: 'actions', headerName: 'Action', width: 130, renderCell: (p) => <Button variant="contained" size="small" onClick={() => handleOpenGRNModal(p.row)}>Create GRN</Button> }
                    ];
                    const grnColumns = [
                        { field: 'grnNo', headerName: 'GRN No', width: 160 },
                        { field: 'gatePassNumber', headerName: 'Gate Pass', width: 130 },
                        { field: 'poid', headerName: 'PO ID', width: 130 },
                        { field: 'vendorName', headerName: 'Vendor', width: 150 },
                        { field: 'status', headerName: 'Status', width: 120 },
                        { field: 'grnDate', headerName: 'GRN Date', width: 200, valueFormatter: (params) => { const val = params.value; if (!val) return 'N/A'; const date = new Date(val); return isNaN(date.getTime()) ? 'N/A' : date.toLocaleString('en-GB'); } },
                        { field: 'actions', headerName: 'Actions', width: 120, renderCell: (p) => <Button size="small" variant="outlined" onClick={() => handlePrintGRN(p.row)}>Print GRN</Button> }
                    ];

                    return (
                        <Box>
                            {/* PO Selection Dropdowns for GRN */}
                            <Paper sx={{ p: 2, mb: 3, bgcolor: '#e3f2fd', border: '1px solid #90caf9' }}>
                                <Grid container spacing={2} alignItems="center">
                                    <Grid item xs={12} md={6}>
                                        <FormControl fullWidth size="small">
                                            <InputLabel>Select PO Number to Create GRN</InputLabel>
                                            <Select
                                                value=""
                                                label="Select PO Number to Create GRN"
                                                onChange={(e) => {
                                                    const pass = openPassesFiltered.find(p => p.id === e.target.value);
                                                    if (pass) handleOpenGRNModal(pass);
                                                }}
                                            >
                                                {openPassesFiltered.map(p => (
                                                    <MenuItem key={p.id} value={p.id}>
                                                        {p.poid} - {p.vendorName || 'Unknown Vendor'} (Pass: {p.passNumber})
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <FormControl fullWidth size="small">
                                            <InputLabel>Select PO Number to Print GRN</InputLabel>
                                            <Select
                                                value=""
                                                label="Select PO Number to Print GRN"
                                                onChange={(e) => {
                                                    const grn = completedGRNs.find(g => g.id === e.target.value);
                                                    if (grn) handlePrintGRN(grn);
                                                }}
                                            >
                                                {completedGRNs.map(g => (
                                                    <MenuItem key={g.id} value={g.id}>
                                                        {g.poid} (GRN: {g.grnNo})
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                </Grid>
                            </Paper>

                            <Typography variant="h6" gutterBottom>Open Gate Passes (GRN Pending)</Typography>
                            <Paper sx={{ height: 350, mb: 4 }}>
                                <DataGrid rows={openPassesFiltered} columns={gpColumns} pageSizeOptions={[10]} />
                            </Paper>
                            <Typography variant="h6" gutterBottom>Created GRNs</Typography>
                            <Paper sx={{ height: 350 }}>
                                <DataGrid rows={completedGRNs} columns={grnColumns} pageSizeOptions={[10]} />
                            </Paper>

                            <Dialog open={openGRNModal} onClose={() => setOpenGRNModal(false)} maxWidth="md" fullWidth>
                                <DialogTitle>Create GRN — Gate Pass: {selectedGatePass?.passNumber}</DialogTitle>
                                <DialogContent dividers>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        Vendor: {selectedGatePass?.vendorName} | PO: {selectedGatePass?.poid} | Vehicle: {selectedGatePass?.vehicleNo}
                                    </Typography>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                        <thead>
                                            <tr style={{ background: '#f5f5f5' }}>
                                                {['Sr.', 'Item', 'Unit', 'Expected Qty', 'Delivered Qty', 'GRN Qty (Confirm)'].map(h => (
                                                    <th key={h} style={{ border: '1px solid #ddd', padding: '6px 8px', textAlign: 'left' }}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {grnItems.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>{idx + 1}</td>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>{item.itemname}</td>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>{item.unit}</td>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>{item.expectedQuantity}</td>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>{item.deliveredQuantity}</td>
                                                    <td style={{ border: '1px solid #ddd', padding: '4px 8px' }}>
                                                        <TextField type="number" size="small" sx={{ width: 80 }}
                                                            value={item.grnQuantity}
                                                            onChange={(e) => {
                                                                const nw = [...grnItems];
                                                                nw[idx].grnQuantity = e.target.value;
                                                                setGrnItems(nw);
                                                            }}
                                                            inputProps={{ min: 0, max: item.deliveredQuantity }} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <TextField fullWidth label="Remarks" multiline rows={2} value={grnRemarks} onChange={(e) => setGrnRemarks(e.target.value)} sx={{ mt: 2 }} />
                                </DialogContent>
                                <DialogActions>
                                    <Button onClick={() => setOpenGRNModal(false)}>Cancel</Button>
                                    <Button variant="contained" onClick={handleSubmitGRN}>Save & Send to Quality Check</Button>
                                </DialogActions>
                            </Dialog>
                        </Box>
                    );
                })()
            }


            {/* ── Local GRN Modal ── */}
            <Dialog open={localGRNModal} onClose={() => setLocalGRNModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create Local GRN - {localGRNSelectedPO?.poid}</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Vendor: {localGRNSelectedPO?.vendorname}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>Items Received:</Typography>
                    {localGRNItems.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <TextField
                                label="Item Name"
                                value={item.itemname}
                                fullWidth
                                disabled
                            />
                            <TextField
                                label="Qty"
                                type="number"
                                value={item.quantity}
                                sx={{ width: 100 }}
                                onChange={(e) => {
                                    const newItems = [...localGRNItems];
                                    newItems[idx].quantity = e.target.value;
                                    setLocalGRNItems(newItems);
                                }}
                            />
                        </Box>
                    ))}

                    <TextField
                        fullWidth
                        label="GRN Remarks"
                        multiline
                        rows={2}
                        value={localGRNRemarks}
                        onChange={(e) => setLocalGRNRemarks(e.target.value)}
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setLocalGRNModal(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleCreateLocalGRN}>
                        Save & Send to Quality Check
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Print Confirmation Dialog */}
            <Dialog open={openPrintDialog} onClose={() => setOpenPrintDialog(false)}>
                <DialogTitle>Confirm Print</DialogTitle>
                <DialogContent>
                    <Typography sx={{ mt: 1 }}>Are you sure you want to print PR: <strong>{printConfig.prNumber}</strong>?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPrintDialog(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleConfirmPrint}>Confirm & Print</Button>
                </DialogActions>
            </Dialog>

            {/* Edit PR History Dialog */}
            <Dialog open={openEditHistoryModal} onClose={() => setOpenEditHistoryModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit PR Record</DialogTitle>
                <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {editHistoryItem && (
                        <>
                            <TextField
                                label="Item Name"
                                fullWidth
                                value={editHistoryItem.itemname || ''}
                                onChange={(e) => setEditHistoryItem({ ...editHistoryItem, itemname: e.target.value })}
                            />
                            <TextField
                                label="Quantity"
                                type="number"
                                fullWidth
                                value={editHistoryItem.quantity || ''}
                                onChange={(e) => setEditHistoryItem({ ...editHistoryItem, quantity: e.target.value })}
                            />
                            <TextField
                                label="Unit"
                                fullWidth
                                value={editHistoryItem.unit || ''}
                                onChange={(e) => setEditHistoryItem({ ...editHistoryItem, unit: e.target.value })}
                            />
                            <TextField
                                label="Remarks"
                                fullWidth
                                multiline
                                rows={2}
                                value={editHistoryItem.remarks || ''}
                                onChange={(e) => setEditHistoryItem({ ...editHistoryItem, remarks: e.target.value })}
                            />
                            <TextField
                                label="Make/Size"
                                fullWidth
                                value={editHistoryItem.make || ''}
                                onChange={(e) => setEditHistoryItem({ ...editHistoryItem, make: e.target.value })}
                            />
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditHistoryModal(false)}>Cancel</Button>
                    <Button onClick={handleSaveEditHistory} variant="contained" color="primary">Save Changes</Button>
                </DialogActions>
            </Dialog>

            {/* Bulk Upload Error Dialog */}
            <Dialog open={openBulkErrorModal} onClose={() => setOpenBulkErrorModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: 'error.main', color: 'white' }}>Bulk Upload Issues Found</DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Typography variant="body1" gutterBottom>
                        The following rows could not be processed:
                    </Typography>
                    <Box sx={{ bgcolor: '#fff5f5', p: 2, borderRadius: 1, border: '1px solid #ffc1c1', maxHeight: 300, overflow: 'auto' }}>
                        {bulkErrors.map((err, idx) => (
                            <Typography key={idx} variant="body2" color="error" sx={{ mb: 1, borderBottom: '1px solid #ffebeb', pb: 0.5 }}>
                                • {err}
                            </Typography>
                        ))}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenBulkErrorModal(false)} variant="contained" color="primary">Close</Button>
                </DialogActions>
            </Dialog>
            {/* Local PO Print Modal */}
            <Dialog open={isLocalPrintModalOpen} onClose={() => setIsLocalPrintModalOpen(false)} maxWidth="lg" fullWidth>
                <DialogTitle>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6">Print Local Purchase Order</Typography>
                        <Box>
                            <Button variant="contained" color="secondary" onClick={() => window.print()} sx={{ mr: 1 }}>
                                🖨️ Print Now
                            </Button>
                            <Button onClick={() => setIsLocalPrintModalOpen(false)}>Close</Button>
                        </Box>
                    </Box>
                </DialogTitle>
                <DialogContent dividers>
                    {printPoData && (
                        <Box sx={{ bgcolor: 'white', p: 1 }}>
                            <POInvoiceTemplate2
                                poData={printPoData}
                                poItems={printPoItems}
                                vendorData={printVendorData}
                                instName={global1.instName}
                                instAddress={global1.instAddress}
                                instPhone={global1.instPhone}
                                instShortName={global1.instShortName}
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsLocalPrintModalOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={() => window.print()}>Confirm & Print</Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default StoreManagerDashboardds2;
