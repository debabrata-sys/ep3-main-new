import React from 'react';

const POInvoiceTemplate2 = ({ poData, poItems, vendorData, instName, instAddress, instPhone, instShortName, globalMake, isAmendment, notes, terms }) => {
    const vendorName = vendorData?.vendorname || vendorData?.name || poData?.vendor || "VENDOR NAME";
    const vendorAddress = vendorData?.address || vendorData?.vendorAddress || poData?.vendorAddress || "";
    const vendorCityState = [vendorData?.city, vendorData?.state].filter(Boolean).join(', ');
    const vendorContact = vendorData?.mobileno || vendorData?.mobile || vendorData?.phone || vendorData?.contact || poData?.mobileno || poData?.vendorContact || "";
    const vendorGst = vendorData?.gst || vendorData?.gstin || vendorData?.gstno || poData?.gst || "";

    // Helper to convert number to words (Simplified)
    const numberToWords = (num) => {
        if (!num) return '';
        const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        const inWords = (n) => {
            if ((n = n.toString()).length > 9) return 'overflow';
            let n_array = ('000000000' + n).slice(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
            if (!n_array) return;
            let str = '';
            str += (n_array[1] != 0) ? (a[Number(n_array[1])] || b[n_array[1][0]] + ' ' + a[n_array[1][1]]) + 'Crore ' : '';
            str += (n_array[2] != 0) ? (a[Number(n_array[2])] || b[n_array[2][0]] + ' ' + a[n_array[2][1]]) + 'Lakh ' : '';
            str += (n_array[3] != 0) ? (a[Number(n_array[3])] || b[n_array[3][0]] + ' ' + a[n_array[3][1]]) + 'Thousand ' : '';
            str += (n_array[4] != 0) ? (a[Number(n_array[4])] || b[n_array[4][0]] + ' ' + a[n_array[4][1]]) + 'Hundred ' : '';
            str += (n_array[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n_array[5])] || b[n_array[5][0]] + ' ' + a[n_array[5][1]]) : '';
            return str;
        };
        return inWords(Math.floor(num));
    };

    const formatDate = (dateString) => {
        if (!dateString) return new Date().toLocaleString('en-GB');
        return new Date(dateString).toLocaleString('en-GB');
    };

    // Calculations
    const totalAmount = poItems.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.price)), 0);

    const totalTaxAmount = poItems.reduce((acc, item) => {
        const lineBase = Number(item.price) * Number(item.quantity);
        const lineTotal = Number(item.total);
        return acc + (lineTotal - lineBase);
    }, 0);

    const grandTotal = totalAmount + totalTaxAmount;
    const hasDimension = poItems.some((item) => String(item.dimension || '').trim());

    return (
        <div style={{
            padding: '20px',
            backgroundColor: 'white',
            color: 'black',
            fontFamily: 'Arial, sans-serif',
            fontSize: '12px'
        }} id="printable-po-area">
            <style>
                {`
                    @media print {
                        @page { size: A4; margin: 10mm; }
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        .po-no-break { break-inside: avoid; page-break-inside: avoid; }
                        .po-table th, .po-table td { border: 1px solid #000 !important; }
                    }
                    .po-table { border-collapse: collapse; width: 100%; table-layout: fixed; border: 1px solid black; }
                    .po-table th, .po-table td { border: 1px solid #000; padding: 4px 6px; vertical-align: top; word-break: break-word; }
                    .border-box { border: 1px solid black; }
                    .flex-between { display: flex; justify-content: space-between; }
                    .bold { font-weight: bold; }
                    .mb-2 { margin-bottom: 16px; }
                    .mt-1 { margin-top: 8px; }
                    .mt-2 { margin-top: 16px; }
                    .p-1 { padding: 8px; }
                    .p-2 { padding: 16px; }
                    .text-center { text-align: center; }
                    .ml-4 { margin-left: 32px; }
                `}
            </style>

            {/* Header */}
            <div className="border-box p-1 mb-2 text-center">
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{instName || "PEOPLE'S PUBLIC SCHOOL"}</div>
                <div style={{ fontSize: '0.9rem' }}>{instAddress || "BHANPUR, KAROND BYPASS ROAD, BHOPAL (M.P.) - 462010"}</div>
                <div style={{ fontSize: '0.9rem' }}>Phone: {instPhone || "(0755) 4005170"}</div>
                <div style={{ fontSize: '1.25rem', textDecoration: 'underline', marginTop: '8px', fontWeight: 'bold' }}>
                    {isAmendment ? "AMENDMENT OF PURCHASE ORDER" : "PURCHASE ORDER"}
                </div>

                <div className="flex-between mt-2" style={{ padding: '0 16px' }}>
                    <div style={{ fontSize: '0.9rem' }}>Ref. No. PO/{new Date().getFullYear()}-{new Date().getFullYear() + 1}/{poData?.poid || '---'}</div>
                    <div style={{ fontSize: '0.9rem' }}>Date {formatDate(poData?.updatedate || new Date())}</div>
                </div>
            </div>

            {/* Vendor Info */}
            <div className="po-no-break border-box p-2 mb-2">
                <div className="bold">To,</div>
                <div className="bold ml-4">{vendorName}</div>
                <div className="ml-4">{vendorAddress || "Address not available"}</div>
                {vendorCityState && <div className="ml-4">{vendorCityState}</div>}
                <div className="ml-4">CONTACT: {vendorContact || "---"}</div>
                <div className="ml-4">GSTIN: {vendorGst || "---"}</div>
            </div>

            {/* Subject */}
            <div className="mb-2">
                <div className="bold">Subject : {poData?.description || "Supply of Material"}</div>
                <div>Dear Sir/Madam,</div>
                <div className="ml-4" style={{ fontStyle: 'italic' }}>We are pleased to place the order for the following Material.</div>
            </div>

            {/* Table */}
            <div className="po-no-break">
                <table className="po-table">
                    <thead>
                        <tr>
                            <th style={{ width: '6%' }}>S.No.</th>
                            <th style={{ width: hasDimension ? '24%' : '28%' }}>DESCRIPTION</th>
                            <th style={{ width: hasDimension ? '10%' : '11%' }}>MAKE</th>
                            {hasDimension && <th style={{ width: '10%' }}>DIMENSION</th>}
                            <th style={{ width: '8%' }}>UoM</th>
                            <th style={{ width: hasDimension ? '7%' : '8%' }}>QTY</th>
                            <th style={{ width: hasDimension ? '11%' : '12%' }}>PRICE</th>
                            <th style={{ width: '12%' }}>TAX AMT</th>
                            <th style={{ width: hasDimension ? '12%' : '15%' }}>TOTAL</th>
                        </tr>
                    </thead>
                    <tbody>
                        {poItems.map((item, index) => {
                            const lineBase = Number(item.price) * Number(item.quantity);
                            const lineTotal = Number(item.total);
                            const lineTax = lineTotal - lineBase;
                            const taxPercent = item.gst || 0;
                            return (
                                <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>
                                        <div className="bold" style={{ fontSize: '0.875rem' }}>{item.itemname}</div>
                                        <div style={{ fontSize: '0.75rem' }}>{item.description}</div>
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            defaultValue={globalMake || item.make || ''}
                                            onChange={(e) => e.target.setAttribute('value', e.target.value)}
                                            style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', textAlign: 'left', font: 'inherit' }}
                                            placeholder="-"
                                        />
                                    </td>
                                    {hasDimension && <td>{item.dimension || '-'}</td>}
                                    <td>{item.unit || item.uom || 'Nos'}</td>
                                    <td>{item.quantity}</td>
                                    <td>{Number(item.price).toFixed(2)}</td>
                                    <td>
                                        {lineTax.toFixed(2)}
                                        <div style={{ fontSize: '0.75rem', display: 'block' }}>(@{taxPercent}%)</div>
                                    </td>
                                    <td>{lineTotal.toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Totals */}
            <div style={{ display: 'flex', border: '1px solid black', borderTop: 'none' }}>
                <div style={{ flex: 1, padding: '16px', borderRight: '1px solid black' }}>
                    <div className="bold" style={{ marginBottom: '8px' }}>Amount in Words:</div>
                    <div style={{ fontStyle: 'italic' }}>RS. {numberToWords(grandTotal).toUpperCase()} ONLY***</div>
                </div>
                <div style={{ width: '300px' }}>
                    <div className="flex-between" style={{ padding: '4px', borderBottom: '1px solid black' }}>
                        <div>Sub Total</div>
                        <div>{totalAmount.toFixed(2)}</div>
                    </div>
                    <div className="flex-between" style={{ padding: '4px', borderBottom: '1px solid black' }}>
                        <div>Total Tax</div>
                        <div>{totalTaxAmount.toFixed(2)}</div>
                    </div>
                    <div className="flex-between" style={{ padding: '4px', borderBottom: '1px solid black' }}>
                        <div>Installation</div>
                        <div>I/c</div>
                    </div>
                    <div className="flex-between" style={{ padding: '4px', borderBottom: '1px solid black' }}>
                        <div>Freight</div>
                        <div>I/c</div>
                    </div>
                    <div className="flex-between bold" style={{ padding: '4px' }}>
                        <div>Grand Total</div>
                        <div>{grandTotal.toFixed(2)}</div>
                    </div>
                </div>
            </div>

            {/* Notes */}
            <div className="border-box mt-2 p-1">
                <div className="bold" style={{ textDecoration: 'underline' }}>Note :-</div>
                <div style={{ fontSize: '0.875rem', whiteSpace: 'pre-line' }}>{notes || "No additional notes."}</div>

                <div className="bold mt-1" style={{ textDecoration: 'underline' }}>Terms & Conditions:</div>
                {terms ? (
                    <div style={{ fontSize: '0.875rem', whiteSpace: 'pre-line' }}>{terms}</div>
                ) : (
                    <React.Fragment>
                        <div style={{ fontSize: '0.875rem' }}>1. Prices: F.O.R. Destination</div>
                        <div style={{ fontSize: '0.875rem' }}>2. Delivery: 10 Days</div>
                        <div style={{ fontSize: '0.875rem' }}>3. Payment: 50% ADVANCE & 50% AFTER 15 DAYS OF INSTALLATION</div>
                    </React.Fragment>
                )}
            </div>

            {/* Terms and Signatures */}
            <div className="border-box mt-2 p-2 flex-between" style={{ alignItems: 'flex-end', minHeight: '150px' }}>
                <div>
                    <div className="bold" style={{ fontSize: '0.875rem', textDecoration: 'underline' }}>Jurisdiction: Bhopal Courts only</div>
                    <div className="bold" style={{ fontSize: '0.875rem', marginTop: '40px' }}>FOR : {instShortName || 'PPS'}</div>
                </div>
                <div className="text-center">
                    <div style={{ height: '50px' }}></div>
                    <div className="bold">Prepared by</div>
                    <div>{poData?.creatorName && !poData.creatorName.includes('@') ? poData.creatorName : "Purchase Officer"}</div>
                </div>
            </div>

        </div>
    );
};

export default POInvoiceTemplate2;
