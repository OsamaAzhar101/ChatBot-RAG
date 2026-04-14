import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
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
  useMediaQuery,
  FormHelperText,
  Tooltip,
  IconButton,
} from "@mui/material";
import { Add, Edit, Delete, Search, Download } from "@mui/icons-material";
import * as XLSX from "xlsx";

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

const statuses = ["All", "Active", "Blocked"];
const roles = ["ADMIN", "USER"];

const headCells = [
  { id: "id", label: "No", sortable: true },
  { id: "firstname", label: "First Name", sortable: false },
  { id: "lastname", label: "Last Name", sortable: false },
  { id: "email", label: "Email", sortable: true },
  { id: "status", label: "Status", sortable: true },
  { id: "role", label: "Role", sortable: false },
  { id: "actions", label: "Actions", sortable: false },
];

const UserManagement = () => {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  const [users, setUsers] = useState([]);
  const [totalElements, setTotalElements] = useState(0);

  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    id: 0,
    firstname: "",
    lastname: "",
    email: "",
    status: "",
    role: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("id");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [validationErrors, setValidationErrors] = useState({});
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    const token = localStorage.getItem("access_token");

    try {
      const res = await axios.get(
        `/api/v1/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            page,
            size: rowsPerPage,
            sort: `${orderBy},${order}`,
            status: filterStatus !== "All" ? filterStatus : undefined,
            search: searchTerm || undefined,
          },
        }
      );

      setUsers(res.data.content);
      setTotalElements(res.data.totalElements);
      setError(null);
    } catch (err) {
      setError("Failed to load users.");
    }
  };


  useEffect(() => {
    fetchUsers();
  }, [page, rowsPerPage, order, orderBy, searchTerm, filterStatus]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };




  const handleExport = async () => {
  const token = localStorage.getItem("access_token");
  const apiUrl = process.env.REACT_APP_API_BASE_URL;

  try {
    const response = await axios.get(`${apiUrl}/api/v1/users/export`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const users = response.data;

    const exportData = users.map((user, index) => ({
      No: index + 1,
      "First Name": user.firstname,
      "Last Name": user.lastname,
      Email: user.email,
      Role: user.role?.name || user.role, // Adjust if role is an object
      Status: user.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");

    XLSX.writeFile(workbook, "users_export.xlsx");
  } catch (error) {
    console.error("Error exporting users:", error);
    alert("Failed to export user data. Please try again.");
  }
};


  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentUser({
      id: 0,
      firstname: "",
      lastname: "",
      email: "",
      status: "Active",
      role: "USER",
    });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleOpenEdit = (user) => {
    setIsEditing(true);
    setCurrentUser({ ...user });
    setValidationErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const validateForm = () => {
    let errors = {};
    if (!currentUser.firstname.trim()) errors.firstname = "First name is required";
    if (!currentUser.lastname.trim()) errors.lastname = "Last name is required";
    if (!currentUser.email.trim()) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(currentUser.email)) errors.email = "Email is invalid";
    if (!currentUser.status) errors.status = "Status is required";
    if (!currentUser.role) errors.role = "Role is required";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const token = localStorage.getItem("access_token");

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      if (isEditing) {
        await axios.put(
          `/api/v1/users/${currentUser.id}`,
          currentUser,
          config
        );
      } else {
        await axios.post(
          `/api/v1/auth/register`,
          currentUser,
          config
        );
      }

      setOpenDialog(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError("Failed to save user.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(
        `/api/v1/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError("Failed to delete user.");
    }
  };

  return (
    <Box sx={{ p: 3, background: colors.background, minHeight: "100vh" }}>
    <Typography variant="h4" gutterBottom fontWeight={700} sx={{ color: '#4285F4' }}>
  Users Management
</Typography>

      <Stack direction={isSmDown ? "column" : "row"} spacing={2} alignItems="center" justifyContent="space-between" mb={2}>
        <Stack direction="row" spacing={2} sx={{ width: isSmDown ? "100%" : "auto" }}>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search Users"
            InputProps={{ startAdornment: <Search fontSize="small" /> }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: isSmDown ? "100%" : 300 }}
          />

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
        </Stack>


<Stack direction="row" spacing={1}>
        <Button
            variant="outlined"
            color="primary"
            startIcon={<Download />}
              onClick={handleExport}
          >
            Export
          </Button>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpenAdd}>
          Add User
        </Button>
        </Stack>
      </Stack>

      {error && <Typography color={colors.error} mb={2}>{error}</Typography>}

      <Paper sx={{ width: "100%", overflow: "hidden" }}>
        <TableContainer>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                {headCells.map((headCell) =>
                  headCell.sortable ? (
                    <TableCell key={headCell.id} sortDirection={orderBy === headCell.id ? order : false}>
                      <TableSortLabel
                        active={orderBy === headCell.id}
                        direction={orderBy === headCell.id ? order : "asc"}
                        onClick={() => handleRequestSort(headCell.id)}
                      >
                        {headCell.label}
                      </TableSortLabel>
                    </TableCell>
                  ) : (
                    <TableCell key={headCell.id}>{headCell.label}</TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={headCells.length} align="center">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.id}</TableCell>
                    <TableCell>{user.firstname}</TableCell>
                    <TableCell>{user.lastname}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.status}</TableCell>
                    <TableCell>{user.role}</TableCell>
                    <TableCell>
                      <Tooltip title="Edit">
                        <IconButton color="primary" size="small" onClick={() => handleOpenEdit(user)}>
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton color="error" size="small" onClick={() => handleDelete(user.id)}>
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalElements}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? "Edit User" : "Add User"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="First Name"
              value={currentUser.firstname}
              onChange={(e) => setCurrentUser({ ...currentUser, firstname: e.target.value })}
              error={!!validationErrors.firstname}
              helperText={validationErrors.firstname}
              fullWidth
            />
            <TextField
              label="Last Name"
              value={currentUser.lastname}
              onChange={(e) => setCurrentUser({ ...currentUser, lastname: e.target.value })}
              error={!!validationErrors.lastname}
              helperText={validationErrors.lastname}
              fullWidth
            />
            <TextField
              label="Email"
              value={currentUser.email}
              onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })}
              error={!!validationErrors.email}
              helperText={validationErrors.email}
              fullWidth
            />
            <FormControl fullWidth error={!!validationErrors.status}>
              <InputLabel>Status</InputLabel>
              <Select
                value={currentUser.status}
                label="Status"
                onChange={(e) => setCurrentUser({ ...currentUser, status: e.target.value })}
              >
                {statuses.filter((s) => s !== "All").map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{validationErrors.status}</FormHelperText>
            </FormControl>
            <FormControl fullWidth error={!!validationErrors.role}>
              <InputLabel>Role</InputLabel>
              <Select
                value={currentUser.role}
                label="Role"
                onChange={(e) => setCurrentUser({ ...currentUser, role: e.target.value })}
              >
                {roles.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{validationErrors.role}</FormHelperText>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEditing ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;
