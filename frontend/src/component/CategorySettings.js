import React, { useState, useMemo, useEffect } from "react";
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
import { Add, Edit, Delete, Search } from "@mui/icons-material";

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

const initialFaqs = [
  {
    id: 1,
    question: "What is GPT?",
    answer: "GPT stands for Generative Pre-trained Transformer.",
    createdAt: "2024-11-01",
    category: "c1",
    module: "m1",
    status: "Active",
  },
  {
    id: 2,
    question: "How to use GPT?",
    answer: "You can use GPT via API keys provided by OpenAI.",
    createdAt: "2023-05-10",
    category: "c2",
    module: "m2",
    status: "Expired",
  },
];

const statuses = ["All", "Active", "Expired"];

const headCells = [
  { id: "no", label: "No", sortable: true },
  { id: "category", label: "Category", sortable: true },
  { id: "description", label: "Description", sortable: false },
  { id: "createdAt", label: "Created At", sortable: true },
  { id: "createdBy", label: "Created By", sortable: true },
  { id: "status", label: "Status", sortable: true },
  { id: "actions", label: "Actions", sortable: false },
];

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const CategorySettings = () => {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  const [faqs, setFaqs] = useState(initialFaqs);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentFaq, setCurrentFaq] = useState({
    id: 0,
    question: "",
    answer: "",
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

  // Debounce search term
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Sorting handler
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  // Filter, search and sort FAQs
  const filteredFaqs = useMemo(() => {
    let filtered = faqs.filter((faq) => {
      const searchMatch =
        faq.question.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        faq.answer.toLowerCase().includes(debouncedSearch.toLowerCase());

      if (!searchMatch) return false;

      if (filterStatus !== "All" && faq.status !== filterStatus) return false;

      return true;
    });

    filtered.sort((a, b) => {
      let aVal, bVal;

      if (orderBy === "no") {
        aVal = faqs.indexOf(a);
        bVal = faqs.indexOf(b);
      } else if (orderBy === "expiresOn" || orderBy === "createdAt") {
        aVal = new Date(a[orderBy]);
        bVal = new Date(b[orderBy]);
      } else if (orderBy === "usage") {
        aVal = Number(a.usage);
        bVal = Number(b.usage);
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
  }, [faqs, debouncedSearch, filterStatus, order, orderBy]);

  // Pagination
  const paginatedFaqs = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredFaqs.slice(start, start + rowsPerPage);
  }, [filteredFaqs, page, rowsPerPage]);

  // Validation
  const validateFaq = () => {
    const errors = {};
    if (!currentFaq.question.trim()) errors.question = "Question is required";
    if (!currentFaq.answer.trim()) errors.answer = "Answer is required";
    if (!currentFaq.createdAt) errors.createdAt = "Creation date is required";
    if (!currentFaq.expiresOn) errors.expiresOn = "Expiration date is required";
    else if (new Date(currentFaq.expiresOn) < new Date(currentFaq.createdAt))
      errors.expiresOn = "Expiration must be after creation date";
    if (!["Active", "Expired"].includes(currentFaq.status))
      errors.status = "Status must be Active or Expired";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save FAQ handler
  const handleSave = () => {
    if (!validateFaq()) return;

    if (isEditing) {
      setFaqs(faqs.map((f) => (f.id === currentFaq.id ? currentFaq : f)));
    } else {
      setFaqs([...faqs, { ...currentFaq, id: Date.now() }]);
    }
    setOpenDialog(false);
  };

  // Delete handlers
  const handleDelete = (id) => setConfirmDeleteId(id);
  const confirmDelete = () => {
    setFaqs(faqs.filter((f) => f.id !== confirmDeleteId));
    setConfirmDeleteId(null);
  };
  const cancelDelete = () => setConfirmDeleteId(null);

  // Pagination controls
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Open Add dialog
  const handleOpenAdd = () => {
    setCurrentFaq({
      id: 0,
      question: "",
      answer: "",
      createdAt: new Date().toISOString().split("T")[0],
      expiresOn: "",
      usage: 0,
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
        Category Management
      </Typography>

           <Stack direction={isSmDown ? "column" : "row"} spacing={2} mb={3} alignItems="center">
     
        <TextField
          size="small"
          variant="outlined"
          placeholder="Search Question or Answer"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <Search color="primary" />,
          }}
          sx={{ width: isSmDown ? "100%" : "400px" }}
        />

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            label="Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {statuses.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box flexGrow={1} />

  {/* <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
          sx={{
            backgroundColor: colors.indicator,
            "&:hover": { backgroundColor: alpha(colors.indicator, 0.85) },
          }}
        >
          Add API Key
        </Button> */}
         <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Add />}
                  onClick={handleOpenAdd}
                >
                  Add Category
                </Button>
      </Stack>

      <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
        <Table size="small" aria-label="Category table">
          <TableHead sx={{ backgroundColor: colors.paperBg }}>
            <TableRow>
              {headCells.map((headCell) => (
                <TableCell
                  key={headCell.id}
                  align={headCell.id === "no" ? "center" : "left"}
                  sortDirection={orderBy === headCell.id ? order : false}
                  sx={{
                    fontWeight: 700,
                    color: colors.text,
                    borderBottom: "none",
                  }}
                >
                  {headCell.sortable ? (
                    <TableSortLabel
                      active={orderBy === headCell.id}
                      direction={orderBy === headCell.id ? order : "asc"}
                      onClick={() => handleRequestSort(headCell.id)}
                      sx={{
                        color: colors.text,
                        "& .MuiTableSortLabel-icon": {
                          color: colors.text,
                        },
                      }}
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
            {paginatedFaqs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No FAQs found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedFaqs.map((faq, idx) => (
                <TableRow
                  key={faq.id}
                  hover
                  sx={{
                    "&:hover": { backgroundColor: colors.hoverBg },
                  }}
                >
                  <TableCell align="center">
                    {page * rowsPerPage + idx + 1}
                  </TableCell>
                  <TableCell>{faq.question}</TableCell>
                  <TableCell sx={{ maxWidth: 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {faq.answer}
                  </TableCell>
                  <TableCell>{faq.category}</TableCell>
                  <TableCell>{faq.module}</TableCell>
                  <TableCell>{faq.status}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit FAQ">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenEdit(faq)}
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete FAQ">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(faq.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredFaqs.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Rows per page:"
          sx={{
            ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows": {
              color: colors.text,
            },
          }}
        />
      </TableContainer>

      {/* Add/Edit FAQ Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? "Edit FAQ" : "Add New FAQ"}</DialogTitle>
        <DialogContent dividers>
          <TextField
            margin="normal"
            label="Question"
            fullWidth
            value={currentFaq.question}
            onChange={(e) =>
              setCurrentFaq((prev) => ({ ...prev, question: e.target.value }))
            }
            error={!!validationErrors.question}
            helperText={validationErrors.question}
            autoFocus
          />
          <TextField
            margin="normal"
            label="Answer"
            fullWidth
            multiline
            minRows={3}
            value={currentFaq.answer}
            onChange={(e) =>
              setCurrentFaq((prev) => ({ ...prev, answer: e.target.value }))
            }
            error={!!validationErrors.answer}
            helperText={validationErrors.answer}
          />
          <TextField
            margin="normal"
            label="Created At"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={currentFaq.createdAt}
            onChange={(e) =>
              setCurrentFaq((prev) => ({ ...prev, createdAt: e.target.value }))
            }
            error={!!validationErrors.createdAt}
            helperText={validationErrors.createdAt}
          />
          <TextField
            margin="normal"
            label="Expires On"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={currentFaq.expiresOn}
            onChange={(e) =>
              setCurrentFaq((prev) => ({ ...prev, expiresOn: e.target.value }))
            }
            error={!!validationErrors.expiresOn}
            helperText={validationErrors.expiresOn}
          />
          <TextField
            margin="normal"
            label="Usage"
            type="number"
            fullWidth
            inputProps={{ min: 0 }}
            value={currentFaq.usage}
            onChange={(e) =>
              setCurrentFaq((prev) => ({
                ...prev,
                usage: Number(e.target.value),
              }))
            }
          />
          <FormControl
            fullWidth
            margin="normal"
            error={!!validationErrors.status}
            size="small"
          >
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={currentFaq.status}
              onChange={(e) =>
                setCurrentFaq((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Expired">Expired</MenuItem>
            </Select>
            {validationErrors.status && (
              <FormHelperText>{validationErrors.status}</FormHelperText>
            )}
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {isEditing ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={confirmDeleteId !== null}
        onClose={cancelDelete}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this FAQ?
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelDelete}>Cancel</Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            Delete  
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CategorySettings;
