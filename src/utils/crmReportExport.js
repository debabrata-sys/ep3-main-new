import * as XLSX from "xlsx";

export const formatReportDate = (value) => {
    if (!value) return "All";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN");
};

export const formatReportDateRange = (startDate, endDate) => {
    if (!startDate && !endDate) return "All Dates";
    return `${formatReportDate(startDate)} to ${formatReportDate(endDate)}`;
};

export const buildFilterRows = (filters = {}) => {
    return Object.entries(filters).map(([label, value]) => [label, value || "All"]);
};

export const createReportWorkbook = ({ title, sheetName, filters = {}, headers, rows, totalRow }) => {
    const worksheetRows = [
        [title],
        ["Generated On", new Date().toLocaleString("en-IN")],
        ...buildFilterRows(filters),
        [],
        headers,
        ...rows
    ];

    if (totalRow) {
        worksheetRows.push(totalRow);
    }

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    return workbook;
};

export const writeReportWorkbook = (workbook) => {
    return XLSX.write(workbook, { bookType: "xlsx", type: "array" });
};

export const addPdfReportHeader = (pdf, title, filters = {}, color = [30, 41, 59]) => {
    pdf.setFontSize(18);
    pdf.setTextColor(...color);
    pdf.text(title, 14, 18);

    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Generated On: ${new Date().toLocaleString("en-IN")}`, 14, 25);

    let y = 31;
    buildFilterRows(filters).forEach(([label, value]) => {
        pdf.text(`${label}: ${value}`, 14, y);
        y += 5;
    });

    return y + 4;
};
