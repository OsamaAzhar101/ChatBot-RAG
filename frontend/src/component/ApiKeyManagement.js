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
import axios from "axios";

const colors = {
  background: "#FFFFFF",
  paperBg: "#dddfe0",
  selectedBg: "#5bc3fd",
  hoverBg: "#e5edf2",
  text: "#4285F4",
  subText: "#4285F4",
  indicator: "#4285F4",
  error: "#b23a3a",
};


const statuses = ["all", "active", "expired"];

const headCells = [
  { id: "label", label: "Label", sortable: true },
  { id: "gptKey", label: "Groq API Key", sortable: false },
  { id: "lastUpdated", label: "Date Added", sortable: true },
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

const ApiKeyManagement = () => {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

const [apiKeys, setApiKeys] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentKey, setCurrentKey] = useState({
    id: 0,
    label: "",
    gptKey: "",
    lastUpdated: new Date().toISOString().split("T")[0],
     status: "active",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("label");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
 
  // Debounced search for performance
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

  // Filtered, searched and sorted keys
  const filteredKeys = useMemo(() => {
    let filtered = apiKeys.filter((k) => {
      // Search by label or key
      const searchMatch =
        k.label.toLowerCase().includes(debouncedSearch.toLowerCase()) ||

        k.gptKey.toLowerCase().includes(debouncedSearch.toLowerCase());

      if (!searchMatch) return false;

      if (filterStatus !== "all" && k.status !== filterStatus) return false;

      return true;
    });

    filtered.sort((a, b) => {
      let aVal = a[orderBy];
      let bVal = b[orderBy];

      if (orderBy === "lastUpdated" || orderBy === "dateExpired") {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else if (orderBy === "usage") {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else {
        aVal = aVal.toString().toLowerCase();
        bVal = bVal.toString().toLowerCase();
      }

      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [apiKeys, debouncedSearch, filterStatus, order, orderBy]);

  // Pagination slicing
  const paginatedKeys = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredKeys.slice(start, start + rowsPerPage);
  }, [filteredKeys, page, rowsPerPage]);

   

  // Save handler for Add/Edit
  const handleSave = async () => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    alert("Missing access token");
    return;
  }

  try {
    const url = isEditing
      ? `/api/v1/gpt-keys/${currentKey.id}`
      : `/api/v1/gpt-keys`;

    const method = isEditing ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(currentKey),
    });

    if (!response.ok) throw new Error("Failed to save key");

    const result = await response.json();

    if (isEditing) {
      setApiKeys((prev) =>
        prev.map((key) => (key.id === result.id ? result : key))
      );
      // alert("Key updated successfully");
    } else {
      setApiKeys((prev) => [...prev, result]);
      // alert("Key created successfully");
    }

    setOpenDialog(false);
    setValidationErrors({});
  } catch (error) {
    console.error("Error saving key:", error);
    alert("Failed to save key");
  }
};


  // Delete handlers
  const handleDelete = (id) => setConfirmDeleteId(id);
  const confirmDelete = async () => {
  const token = localStorage.getItem("access_token");

  try {
    const response = await fetch(
      `/api/v1/gpt-keys/${confirmDeleteId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete API key");
    }

    // On success, remove from UI
    setApiKeys(apiKeys.filter((k) => k.id !== confirmDeleteId));
  } catch (error) {
    console.error("Error deleting API key:", error);
  } finally {
    setConfirmDeleteId(null);
  }
};

  const cancelDelete = () => setConfirmDeleteId(null);

  // Pagination change handlers
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

 
const handleCreateKey = async () => {
  try {
    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
      alert("Missing access token");
      return;
    }

    const response = await axios.post(
      `/api/v1/gpt-keys`,
      currentKey,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.status === 200 || response.status === 201) {
      // alert("Key created successfully");
      setOpenDialog(false);
      fetchApiKeys();  
    }
  } catch (error) {
    console.error("Error creating key:", error);
    alert("Failed to create key");
  }
};

  // Open Add dialog with default values
  const handleOpenAdd = () => {
    setCurrentKey({
      id: 0,
      label: "",
      gptKey: "",
      lastUpdated: new Date().toISOString().split("T")[0],
       status: "active",
    });
    setIsEditing(false);
    setValidationErrors({});
    setOpenDialog(true);
  };

  // Open Edit dialog with selected key data
  const handleOpenEdit = (apiKey) => {
    setCurrentKey(apiKey);
    setIsEditing(true);
    setValidationErrors({});
    setOpenDialog(true);  
  };

  const handleUpdateKey = async () => {
  const token = localStorage.getItem("access_token");

  try {
    const response = await fetch(
      `/api/v1/gpt-keys/${currentKey.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(currentKey),
      }
    );

    if (!response.ok) throw new Error("Failed to update key");

    const updatedKey = await response.json();

    setApiKeys((prev) =>
      prev.map((key) => (key.id === updatedKey.id ? updatedKey : key))
    );
    setOpenDialog(false);
  } catch (err) {
    console.error("Update failed", err);
  }
};

  // Close dialog reset
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setValidationErrors({});
  };

// 👇 Define fetchApiKeys at the top level inside your component
const fetchApiKeys = async () => {
  setLoading(true);
  const token = localStorage.getItem("access_token");

  try {
    const response = await fetch(`/api/v1/gpt-keys`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch API keys");

    const data = await response.json();
    setApiKeys(data);
  } catch (err) {
    console.error(err);
    setError("Unable to load API keys");
  } finally {
    setLoading(false);
  }
};

// 👇 Call it once on component mount
useEffect(() => {
  fetchApiKeys();
}, []);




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
        API Key Management
      </Typography>

      {/* Filters and Add button */}
      <Stack
        direction={isSmDown ? "column" : "row"}
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <Stack
          direction={isSmDown ? "column" : "row"}
          spacing={1}
          sx={{ width: isSmDown ? "100%" : "auto" }}
        >
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search label or key"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <Search color="disabled" />,
            }}
            sx={{ width: isSmDown ? "100%" : 300 }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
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
        </Stack>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
          color="primary"
        >
          Add API Key
        </Button>
      </Stack>

      {/* Table */}
      <TableContainer component={Paper} sx={{ maxHeight: 440 }}>
        <Table stickyHeader aria-label="API Keys Table" size="small">
          <TableHead>
            <TableRow>
              {headCells.map((headCell) => (
                <TableCell
                  key={headCell.id}
                  sortDirection={orderBy === headCell.id ? order : false}
                  align={headCell.id === "actions" ? "center" : "left"}
                  sx={{ fontWeight: 600, backgroundColor: colors.paperBg }}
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
            {paginatedKeys.length === 0 ? (
              <TableRow>
                <TableCell colSpan={headCells.length} align="center" sx={{ py: 3 }}>
                  No API keys found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedKeys.map((key) => (
                <TableRow
                  key={key.id}
                  hover
                  sx={{
                    "&:hover": { backgroundColor: colors.hoverBg },
                  }}
                >
                  <TableCell>{key.label}</TableCell>
                 <TableCell>
  <Tooltip title={key.key} placement="top">
    <span style={{ display: "inline-block", wordBreak: "break-all", whiteSpace: "normal", maxWidth: "200px" }}>
      {key.gptKey}
    </span>
  </Tooltip>
</TableCell>

                  <TableCell>{formatDate(key.lastUpdated)}</TableCell>
                   <TableCell>
                    <Typography
                      color={key.status === "active" ? "green" : "error"}
                      fontWeight={700}
                    >
                      {key.status}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title="Edit">
                      <IconButton onClick={() => handleOpenEdit(key)} size="small">
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(key.id)} size="small" color="error">
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filteredKeys.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        sx={{ mt: 1 }}
      />

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? "Edit Groq API Key" : "Add Groq API Key"}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Label"
              fullWidth
              value={currentKey.label}
              onChange={(e) => setCurrentKey({ ...currentKey, label: e.target.value })}
              error={!!validationErrors.label}
              helperText={validationErrors.label}
              autoFocus
            />

            <TextField
              label="Groq API Key"
              fullWidth
              value={currentKey.gptKey}
              onChange={(e) => setCurrentKey({ ...currentKey, gptKey: e.target.value })}
              error={!!validationErrors.gptKey}
              helperText={validationErrors.gptKey}
              placeholder="gsk_xxxxxxxxxxxxxxxxxxxxxxxx"
            />

            <TextField
              label="Date Added"
              type="date"
              fullWidth
              value={currentKey.lastUpdated}
              onChange={(e) => setCurrentKey({ ...currentKey, lastUpdated: e.target.value })}
              InputLabelProps={{ shrink: true }}
              error={!!validationErrors.lastUpdated}
              helperText={validationErrors.lastUpdated}
            />

            

            <FormControl fullWidth error={!!validationErrors.status}>
              <InputLabel>Status</InputLabel>
              <Select
                value={currentKey.status}
                label="Status"
                onChange={(e) => setCurrentKey({ ...currentKey, status: e.target.value })}
              >
                {["active", "expired"].map((statusOption) => (
                  <MenuItem key={statusOption} value={statusOption}>
                    {statusOption}
                  </MenuItem>
                ))}
              </Select>
              {validationErrors.status && (
                <FormHelperText>{validationErrors.status}</FormHelperText>
              )}
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
           <Button onClick={handleSave} variant="contained" color="primary">
    {isEditing ? "Update" : "Add"}
  </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!confirmDeleteId} onClose={cancelDelete}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this API key? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelDelete}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApiKeyManagement;
