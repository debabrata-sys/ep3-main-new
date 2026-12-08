import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ep1 from "../api/ep1.js";
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import autoTable from "jspdf-autotable";
import global1 from "./global1.js";
import {
  addPdfReportHeader,
  createReportWorkbook,
  formatReportDateRange,
  writeReportWorkbook
} from "../utils/crmReportExport.js";
import SchoolIcon from "@mui/icons-material/School";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const COLORS = [
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#dc2626",
  "#4d7c0f",
  "#475569",
  "#9333ea"
];

const CrmdsCourseWisePipelineReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pipelineStage, setPipelineStage] = useState("ALL");
  const [pipelineStagesList, setPipelineStagesList] = useState([]);
  const [summary, setSummary] = useState([]);
  const [allStages, setAllStages] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const chartRef = useRef(null);
  const colid = global1.colid;

  const loadPipelineStages = useCallback(async () => {
    try {
      const res = await ep1.get("/api/v2/getallpipelinestageag", {
        params: { colid }
      });
      const stages = (res.data.data || [])
        .map((stage) => stage.stagename || stage.name)
        .filter(Boolean);
      setPipelineStagesList(stages);
    } catch (error) {
      console.error(error);
    }
  }, [colid]);

  const generateReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await ep1.post("/api/v2/crmds/coursewise-pipeline-report", {
        colid,
        startDate,
        endDate,
        pipelineStage
      });

      if (res.data.success) {
        setSummary(res.data.summary || []);
        setAllStages(res.data.allStages || []);
        setLeads(res.data.data || []);
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Unable to generate course wise report");
    } finally {
      setLoading(false);
    }
  }, [colid, endDate, pipelineStage, startDate]);

  useEffect(() => {
    loadPipelineStages();
    generateReport();
  }, [generateReport, loadPipelineStages]);

  const chartData = useMemo(() => {
    return summary.slice(0, 20).map((row) => {
      const item = {
        course: row.course,
        total: row.total
      };
      allStages.forEach((stage) => {
        item[stage] = row.stageCounts?.[stage] || 0;
      });
      return item;
    });
  }, [summary, allStages]);

  const tableRows = useMemo(() => {
    return summary.map((row, index) => ({
      id: row.course || index,
      course: row.course,
      total: row.total,
      ...allStages.reduce((acc, stage) => {
        acc[stage] = row.stageCounts?.[stage] || 0;
        return acc;
      }, {})
    }));
  }, [summary, allStages]);

  const totalLeads = summary.reduce((total, row) => total + (row.total || 0), 0);
  const reportFilters = {
    "Date Range": formatReportDateRange(startDate, endDate),
    "Pipeline Stage": pipelineStage === "ALL" ? "All Stages" : pipelineStage
  };

  const summaryColumns = [
    { field: "course", headerName: "Course Interested", flex: 1.8, minWidth: 220 },
    ...allStages.map((stage) => ({
      field: stage,
      headerName: stage,
      type: "number",
      flex: 1,
      minWidth: 130
    })),
    { field: "total", headerName: "Total", type: "number", flex: 0.8, minWidth: 100 }
  ];

  const leadColumns = [
    { field: "name", headerName: "Lead Name", flex: 1.3, minWidth: 160 },
    { field: "phone", headerName: "Phone", flex: 1, minWidth: 130 },
    { field: "email", headerName: "Email", flex: 1.4, minWidth: 180 },
    { field: "course_interested", headerName: "Course Interested", flex: 1.3, minWidth: 180 },
    { field: "pipeline_stage", headerName: "Pipeline Stage", flex: 1.2, minWidth: 160 },
    { field: "assignedto", headerName: "Counsellor", flex: 1.2, minWidth: 170 },
    {
      field: "createdAt",
      headerName: "Created Date",
      flex: 1,
      minWidth: 130,
      valueGetter: (params) => params.value ? new Date(params.value).toLocaleDateString("en-IN") : ""
    }
  ];

  const exportExcel = () => {
    if (!summary.length) return alert("No data to export");

    const headers = ["Course Interested", ...allStages, "Total"];
    const rows = summary.map((row) => [
      row.course || "Not Specified",
      ...allStages.map((stage) => row.stageCounts?.[stage] || 0),
      row.total || 0
    ]);
    const totalRow = [
      "Total",
      ...allStages.map((stage) => summary.reduce((total, row) => total + (row.stageCounts?.[stage] || 0), 0)),
      totalLeads
    ];
    const workbook = createReportWorkbook({
      title: "Course Wise Pipeline Report",
      sheetName: "Course Summary",
      filters: reportFilters,
      headers,
      rows,
      totalRow
    });
    const leadHeaders = ["Lead Name", "Phone", "Email", "Course Interested", "Pipeline Stage", "Counsellor", "Source", "Created Date"];
    const leadRows = leads.map((lead) => [
      lead.name || "",
      lead.phone || "",
      lead.email || "",
      lead.course_interested || "Not Specified",
      lead.pipeline_stage || "Unknown",
      lead.assignedto || "Unassigned",
      lead.source || "",
      lead.createdAt ? new Date(lead.createdAt).toLocaleDateString("en-IN") : ""
    ]);
    const leadSheet = createReportWorkbook({
      title: "Course Wise Pipeline Lead Details",
      sheetName: "Lead Details",
      filters: reportFilters,
      headers: leadHeaders,
      rows: leadRows,
      totalRow: ["Total", leads.length, "", "", "", "", "", ""]
    }).Sheets["Lead Details"];
    workbook.SheetNames.push("Lead Details");
    workbook.Sheets["Lead Details"] = leadSheet;
    const buffer = writeReportWorkbook(workbook);
    saveAs(new Blob([buffer], { type: "application/octet-stream" }), "Course_Wise_Pipeline_Report.xlsx");
  };

  const exportPDF = async () => {
    if (!summary.length) return alert("No data to export");

    const pdf = new jsPDF("p", "mm", "a4");
    let currentY = addPdfReportHeader(pdf, "Course Wise Pipeline Report", reportFilters, [21, 101, 192]);
    pdf.text(`Total Leads: ${totalLeads}`, 14, currentY);
    currentY += 6;
    if (chartRef.current) {
      const canvas = await html2canvas(chartRef.current, {
        scale: 2,
        backgroundColor: "#ffffff"
      });
      const imgData = canvas.toDataURL("image/png");
      const pdfWidth = pdf.internal.pageSize.getWidth() - 28;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 14, currentY, pdfWidth, Math.min(imgHeight, 95));
      currentY += Math.min(imgHeight, 95) + 8;
    }

    autoTable(pdf, {
      startY: currentY,
      head: [["Course Interested", ...allStages, "Total"]],
      body: summary.map((row) => [
        row.course || "Not Specified",
        ...allStages.map((stage) => row.stageCounts?.[stage] || 0),
        row.total || 0
      ]),
      foot: [[
        "Total",
        ...allStages.map((stage) => summary.reduce((total, row) => total + (row.stageCounts?.[stage] || 0), 0)),
        totalLeads
      ]],
      styles: { fontSize: 7, cellPadding: 1.6 },
      headStyles: { fillColor: [21, 101, 192], textColor: 255 },
      footStyles: { fillColor: [15, 118, 110], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      margin: { left: 8, right: 8 }
    });

    pdf.save("Course_Wise_Pipeline_Report.pdf");
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: "100vh", bgcolor: "#f8fafc" }}>
      <Box sx={{ bgcolor: "#0f766e", borderRadius: 2, p: 3, mb: 3, color: "white", display: "flex", alignItems: "center", gap: 2 }}>
        <SchoolIcon sx={{ fontSize: 38 }} />
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Course Wise Report
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Course interested by pipeline stage
          </Typography>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ p: 3, mb: 3, border: "1px solid #e2e8f0", borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel id="pipeline-stage-label">Pipeline Stage</InputLabel>
              <Select
                labelId="pipeline-stage-label"
                value={pipelineStage}
                label="Pipeline Stage"
                onChange={(event) => setPipelineStage(event.target.value)}
              >
                <MenuItem value="ALL">All Stages</MenuItem>
                {pipelineStagesList.map((stage) => (
                  <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2.4}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Start Date"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={2.4}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="End Date"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={4.2} sx={{ display: "flex", gap: 1 }}>
            <Button variant="contained" onClick={generateReport} disabled={loading} sx={{ flex: 1, bgcolor: "#0f766e", textTransform: "none", fontWeight: 700 }}>
              {loading ? "Generating..." : "Generate"}
            </Button>
            <Button variant="outlined" color="success" startIcon={<DownloadIcon />} onClick={exportExcel} sx={{ textTransform: "none", fontWeight: 700 }}>
              Excel
            </Button>
            <Button variant="outlined" color="error" startIcon={<PictureAsPdfIcon />} onClick={exportPDF} sx={{ textTransform: "none", fontWeight: 700 }}>
              PDF
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2 }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>Total Leads</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{totalLeads}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2 }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>Courses</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{summary.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2, border: "1px solid #e2e8f0", borderRadius: 2 }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>Pipeline Stages</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>{allStages.length}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper ref={chartRef} elevation={0} sx={{ p: 3, mb: 3, border: "1px solid #e2e8f0", borderRadius: 2, bgcolor: "white" }}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          Course Distribution by Pipeline Stage
        </Typography>
        <Box sx={{ width: "100%", height: 430 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 110 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="course" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 12, fill: "#475569" }} />
              <YAxis tick={{ fill: "#475569" }} />
              <Tooltip />
              <Legend />
              {allStages.map((stage, index) => (
                <Bar key={stage} dataKey={stage} stackId="pipeline" fill={COLORS[index % COLORS.length]} maxBarSize={70}>
                  {index === allStages.length - 1 && <LabelList dataKey="total" position="top" style={{ fill: "#334155", fontWeight: 700 }} />}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ mb: 3, border: "1px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>Course Summary</Typography>
        </Box>
        <Box sx={{ height: 460, width: "100%" }}>
          <DataGrid
            rows={tableRows}
            columns={summaryColumns}
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            disableRowSelectionOnClick
            sx={{ border: "none" }}
          />
        </Box>
      </Paper>

      <Paper elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>Lead Details</Typography>
        </Box>
        <Box sx={{ height: 560, width: "100%" }}>
          <DataGrid
            rows={leads.map((lead, index) => ({ id: lead._id || index, ...lead }))}
            columns={leadColumns}
            pageSizeOptions={[20, 50, 100]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            disableRowSelectionOnClick
            sx={{ border: "none" }}
          />
        </Box>
      </Paper>
    </Box>
  );
};

export default CrmdsCourseWisePipelineReport;
