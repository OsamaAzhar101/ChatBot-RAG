import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  TablePagination,
  TableSortLabel,
  useTheme,
  alpha,
  useMediaQuery,
  FormHelperText,
} from "@mui/material";
import { Add, Edit, Delete, Search, UploadFile, Download } from "@mui/icons-material";
import CircularProgress from '@mui/material/CircularProgress';

const colors = {
  background: "#fff",
  paperBg: "#dddfe0",
  selectedBg: "#5bc3fd",
  hoverBg: "#e5edf2",
  text: "#4285F4",
  subText: "#4285F4",
  indicator: "#4285F4",
  error: "#b23a3a",
};

const statuses = ["All", "Active", "Expired"];

const headCells = [
  { id: "no", label: "No", sortable: true },
  { id: "questionEn", label: "Question (English)", sortable: false },
  { id: "answerEn", label: "Answer (English)", sortable: false },
  { id: "intentTag", label: "Intent", sortable: true },
  { id: "module", label: "Module", sortable: true },
  { id: "category", label: "Category", sortable: true },
  { id: "status", label: "Status", sortable: true },
  { id: "actions", label: "Actions", sortable: false },
];

const FaqManagement = () => {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  const [faqs, setFaqs] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentFaq, setCurrentFaq] = useState({
    id: 0,
    questionEn: "",
    answerEn: "",
    createdAt: new Date().toISOString().split("T")[0],
    expiresOn: "",
    usage: 0,
    status: "Active",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("no");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [error, setError] = useState(null);
   const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
const [isLoading, setIsLoading] = useState(false);

  const fetchFaqs = async (currentPage = 0, pageSize = 10) => {
    const token = localStorage.getItem("access_token");
    const apiUrl = process.env.REACT_APP_API_BASE_URL;

    try {
      const response = await axios.get(`/api/v1/kb`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page: currentPage,
          size: pageSize,
        },
      });

      setFaqs(response.data.content);
      setTotalPages(response.data.totalPages);
      setError(null);
    } catch (error) {
      setError("Error fetching FAQs");
      console.error("Error fetching FAQs:", error);
    }
  };

  useEffect(() => {
    fetchFaqs(page, size);
  }, [page, size]);

  const handleNextPage = () => {
    if (page < totalPages - 1) setPage(page + 1);
  };

  const handlePrevPage = () => {
    if (page > 0) setPage(page - 1);
  };

  // useEffect(() => {
  //   const fetchFaqs = async () => {
  //     const token = localStorage.getItem("access_token");
  //     const apiUrl = process.env.REACT_APP_API_BASE_URL;

  //     try {
  //       const response = await axios.get(`${apiUrl}/api/v1/kb`, {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       });
  //       const faqsData = response.data;
  //       setFaqs(faqsData);
  //     } catch (error) {
  //       setError("Error fetching FAQs");
  //       console.error("Error fetching FAQs:", error);
  //     }
  //   };
  //   fetchFaqs();
  // }, []);

  // Sorting handler
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };



  // Filter, search, and sort FAQs
  const filteredFaqs = useMemo(() => {
    let filtered = faqs.filter((faq) => {
      const searchMatch =
        faq.questionEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        faq.answerEn.toLowerCase().includes(searchTerm.toLowerCase());

      if (!searchMatch) return false;

      if (filterStatus !== "All" && faq.status !== filterStatus) return false;

      return true;
    });

    filtered.sort((a, b) => {
      let aVal, bVal;

      if (orderBy === "no") {
        aVal = faqs.indexOf(a);
        bVal = faqs.indexOf(b);
      } else if (orderBy === "status") {
        aVal = a.status.toLowerCase();
        bVal = b.status.toLowerCase();
      } else {
        aVal = a[orderBy]?.toString().toLowerCase() ?? "";
        bVal = b[orderBy]?.toString().toLowerCase() ?? "";
      }

      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [faqs, searchTerm, filterStatus, order, orderBy]);

  // Pagination
  const paginatedFaqs = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredFaqs.slice(start, start + rowsPerPage);
  }, [filteredFaqs, page, rowsPerPage]);

  // Open Add dialog
  const handleOpenAdd = () => {
    setCurrentFaq({
      id: 0,
      questionEn: "",
      answerEn: "",
      createdAt: new Date().toISOString().split("T")[0],
       status: "Active",
    });
    setIsEditing(false);
    setValidationErrors({});
    setOpenDialog(true);
  };

  // Open Edit dialog
  const handleOpenEdit = (faq) => {
    setCurrentFaq(faq);
    setIsEditing(true);
    setValidationErrors({});
    setOpenDialog(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setValidationErrors({});
  };

  // Handle form submission
 const handleSubmit = async () => {
  const apiUrl = process.env.REACT_APP_API_BASE_URL;
  const token = localStorage.getItem("access_token");

  if (!currentFaq.questionEn || !currentFaq.answerEn) {
    setValidationErrors({
      questionEn: !currentFaq.questionEn ? "Question is required" : "",
      answerEn: !currentFaq.answerEn ? "Answer is required" : "",
    });
    return;
  }





  try {
    if (isEditing) {
      // PUT request to update existing FAQ
      await axios.put(
        `/api/v1/kb/${currentFaq.id}`,
        currentFaq,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setFaqs((prev) =>
        prev.map((faq) => (faq.id === currentFaq.id ? { ...faq, ...currentFaq } : faq))
      );
    } else {
      // POST request to add new FAQ
      const response = await axios.post(
        `/api/v1/kb`,
        currentFaq,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setFaqs((prev) => [...prev, response.data]);
    }
  } catch (error) {
    console.error(isEditing ? "Error updating FAQ:" : "Error adding FAQ:", error);
  }

  setOpenDialog(false);
};

  // Handle delete confirm dialog logic here (not shown for brevity)...

  const handleDelete = async (id) => {
  const apiUrl = process.env.REACT_APP_API_BASE_URL;
  const token = localStorage.getItem("access_token");

  try {
    await axios.delete(`/api/v1/kb/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setFaqs((prev) => prev.filter((faq) => faq.id !== id));
  } catch (error) {
    console.error("Error deleting FAQ:", error);
    setError("Error deleting FAQ");
  }
};

  // Handle bulk import from Excel
  // const handleImport = (event) => {
  //   const file = event.target.files[0];
  //   if (!file) return;

  //   const reader = new FileReader();
  //   reader.onload = (evt) => {
  //     const data = new Uint8Array(evt.target.result);
  //     const workbook = XLSX.read(data, { type: "array" });
  //     const firstSheetName = workbook.SheetNames[0];
  //     const worksheet = workbook.Sheets[firstSheetName];
  //     const jsonData = XLSX.utils.sheet_to_json(worksheet);

  //     // Expect jsonData to be array of FAQs with keys matching your FAQ model.
  //     // You may want to normalize keys here:
  //     const importedFaqs = jsonData.map((item, idx) => ({
  //       id: Date.now() + idx, // temp unique id
  //       questionEn: item["Question (English)"] || item.questionEn || "",
  //       answerEn: item["Answer (English)"] || item.answerEn || "",
  //       intentTag: item["Intent"] || item.intentTag || "",
  //       module: item["Module"] || item.module || "",
  //       category: item["Category"] || item.category || "",
  //       status: item["Status"] || item.status || "Active",
  //       createdAt: item["Created At"] || new Date().toISOString().split("T")[0],
  //        usage: item["Usage"] || 0,
  //     }));

  //     setFaqs((prev) => [...prev, ...importedFaqs]);
  //   };

  //   reader.readAsArrayBuffer(file);
  //   event.target.value = null; // reset input
  // };


  const handleImport = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const token = localStorage.getItem("access_token");
  const apiUrl = process.env.REACT_APP_API_BASE_URL;

  const formData = new FormData();
  formData.append("file", file);

  setIsLoading(true); // Start loading

  try {
    const response = await axios.post(`/api/v1/kb/import`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    alert("Import successful: " + response.data);
  } catch (error) {
    console.error("Import failed:", error);
    alert("Import failed. Please try again.");
  } finally {
    setIsLoading(false); // Stop loading
  }
};


  // Handle export to Excel
  
const handleExport = async () => {
  const token = localStorage.getItem("access_token");
  const apiUrl = process.env.REACT_APP_API_BASE_URL;

  try {
    const response = await axios.get(`/api/v1/kb/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = response.data;

    // Map the response to export format
    const exportData = data.map((faq, index) => ({
      No: index + 1,
      "Question (English)": faq.questionEn,
      "Answer (English)": faq.answerEn,
      Intent: faq.intentTag,
      Module: faq.module,
      Category: faq.category,
      Status: faq.status,
      "Created At": faq.createdAt,
      "Expires On": faq.expiresOn,
      Usage: faq.usage,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "FAQs");

    XLSX.writeFile(workbook, "faqs_export.xlsx");
  } catch (error) {
    console.error("Error exporting FAQs:", error);
    alert("Failed to export data. Please try again.");
  }
};
  return (
    <Box
      sx={{
        p: 3,
        background: colors.background,
        minHeight: "100vh",
        color: colors.text,
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <Typography variant="h4" gutterBottom fontWeight={700}>
        FAQs Management
      </Typography>

      <Stack
        direction={isSmDown ? "column" : "row"}
        spacing={2}
        alignItems={isSmDown ? "stretch" : "center"}
        justifyContent="space-between"
        mb={3}
      >
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search FAQs"
          InputProps={{
            startAdornment: <Search fontSize="small" />,
          }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ width: isSmDown ? "100%" : 300 }}
        />

        <Stack direction="row" spacing={1}>
            <Button
      variant="outlined"
      color="primary"
      startIcon={
        isLoading ? (
          <CircularProgress size={20} color="inherit" />
        ) : (
          <UploadFile />
        )
      }
      component="label"
      disabled={isLoading}
    >
      {isLoading ? "Importing..." : "Bulk Import"}
      <input
        type="file"
        hidden
        accept=".xlsx, .xls, .csv"
        onChange={handleImport}
      />
    </Button>

          <Button
            variant="outlined"
            color="primary"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Export
          </Button>

          <FormControl sx={{ minWidth: 120 }} size="small">
            <InputLabel>Status</InputLabel>
            <Select
              value={filterStatus}
              label="Status"
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              {statuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenAdd}
          >
            Add FAQ
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Typography color={colors.error} mb={2}>
          {error}
        </Typography>
      )}

      <Paper sx={{ width: "100%", overflow: "hidden" }}>
        <TableContainer>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                {headCells.map((headCell) => (
                  <TableCell
                    key={headCell.id}
                    sortDirection={orderBy === headCell.id ? order : false}
                    sx={{ minWidth: headCell.id === "actions" ? 130 : 80 }}
                  >
                    {headCell.sortable ? (
                      <TableSortLabel
                        active={orderBy === headCell.id}
                        direction={orderBy === headCell.id ? order : "asc"}
                        onClick={() => handleRequestSort(headCell.id)}
                      >
                        {headCell.label}
                      </TableSortLabel>
                    ) : (
                      headCell.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedFaqs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={headCells.length} align="center">
                    No FAQs found.
                  </TableCell>
                </TableRow>
              )}

              {paginatedFaqs.map((faq, idx) => (
                <TableRow key={faq.id} hover>
                  <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell>{faq.questionEn}</TableCell>
                  <TableCell>{faq.answerEn}</TableCell>
                  <TableCell>{faq.intentTag || "-"}</TableCell>
                  <TableCell>{faq.module || "-"}</TableCell>
                  <TableCell>{faq.category || "-"}</TableCell>
                  <TableCell>{faq.status}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit FAQ">
                      <IconButton onClick={() => handleOpenEdit(faq)} size="small">
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                     <Tooltip title="Delete">
    <IconButton color="error" onClick={() => handleDelete(faq.id)}>
      <Delete />
    </IconButton>
  </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredFaqs.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Paper>

      {/* Add/Edit Dialog */}
    <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
  <DialogTitle>{isEditing ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
  <DialogContent>

    <TextField
      fullWidth
      margin="dense"
      label="Module"
      value={currentFaq.module}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, module: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Category"
      value={currentFaq.category}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, category: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Intent Tag"
      value={currentFaq.intentTag}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, intentTag: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Question (English)"
      value={currentFaq.questionEn}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, questionEn: e.target.value }))}
      error={Boolean(validationErrors.questionEn)}
      helperText={validationErrors.questionEn}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Answer (English)"
      multiline
      minRows={3}
      value={currentFaq.answerEn}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, answerEn: e.target.value }))}
      error={Boolean(validationErrors.answerEn)}
      helperText={validationErrors.answerEn}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Question (Malay)"
      value={currentFaq.questionMy}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, questionMy: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Answer (Malay)"
      multiline
      minRows={3}
      value={currentFaq.answerMy}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, answerMy: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Alternate Phrases"
      value={currentFaq.altPhrases}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, altPhrases: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Version"
      value={currentFaq.version}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, version: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Source Reference"
      value={currentFaq.sourceRef}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, sourceRef: e.target.value }))}
    />

    <TextField
      fullWidth
      margin="dense"
      label="Video URL"
      value={currentFaq.videoUrl}
      onChange={(e) => setCurrentFaq(prev => ({ ...prev, videoUrl: e.target.value }))}
    />

    <FormControl fullWidth margin="dense" size="small">
      <InputLabel>Status</InputLabel>
      <Select
        value={currentFaq.status}
        label="Status"
        onChange={(e) => setCurrentFaq(prev => ({ ...prev, status: e.target.value }))}
      >
        {statuses.filter(status => status !== "All").map(status => (
          <MenuItem key={status} value={status}>
            {status}
          </MenuItem>
        ))}
      </Select>
    </FormControl>

  </DialogContent>
  <DialogActions>
    <Button onClick={handleCloseDialog}>Cancel</Button>
    <Button onClick={handleSubmit} variant="contained" color="primary">
      {isEditing ? "Update" : "Add"}
    </Button>
  </DialogActions>
</Dialog>
    </Box>
  );
};

export default FaqManagement;
