    import React, { useEffect, useState } from "react";
    import { useNavigate } from "react-router-dom";
    import { Menu, MenuItem, IconButton, Avatar, Typography, ListItemIcon } from "@mui/material";
    import LogoutIcon from "@mui/icons-material/Logout";
    import AccountCircleIcon from "@mui/icons-material/AccountCircle";
    import LockResetIcon from "@mui/icons-material/LockReset";
    import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
    import "../style/Header.css";

    export default function Header() {
      const navigate = useNavigate();
      const [anchorEl, setAnchorEl] = React.useState(null);
      const [currentTime, setCurrentTime] = useState("");
      const [isAdmin, setIsAdmin] = useState(false);
      const userName = localStorage.getItem("user_name") || "Guest";

      // Check accessToken and role
    /*  useEffect(() => {
        const accessToken = localStorage.getItem("accessToken");
        let role = null;
        if (accessToken) {
          try {
            const payload = JSON.parse(atob(accessToken.split('.')[1]));
            role = payload.role;
          } catch (e) {
            role = null;
          }
        }
        setIsAdmin(role === "ADMIN");
      }, []);*/

      // Update time every second
      useEffect(() => {
        const updateTime = () => {
          const now = new Date();
          setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        };

        updateTime(); // initial call
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
      }, []);

    useEffect(() => {
      const userRole = localStorage.getItem("user_role");
      setIsAdmin(userRole === "ADMIN");
    }, []);

      const handleOpenMenu = (event) => setAnchorEl(event.currentTarget);
      const handleCloseMenu = () => setAnchorEl(null);

      const handleLogout = async () => {
        handleCloseMenu();
        try {
          await fetch("/api/v1/auth/logout", {
            method: "POST",
            credentials: "include",
          });
          localStorage.clear();
          navigate("/login");
        } catch (err) {
          console.error("Logout failed", err);
        }
      };

      const handleAdmin = () => {
        handleCloseMenu();
        navigate("/admin");
      };

      const handleChangePassword = () => {
        handleCloseMenu();
        navigate("/change-password");
      };

      return (
        <header
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: "60px",
            backgroundColor: "#2E7D32",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 24px",
            boxShadow: "0 2px 6px rgba(184, 197, 250, 0.35)",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              backgroundColor: "#ffffff20", // semi-transparent white
              padding: "8px 16px",
              borderRadius: "30px",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Avatar sx={{ bgcolor: "#A5D6A7", width: 32, height: 32 }}>
                <AccountCircleIcon fontSize="small" />
              </Avatar>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: "1.1rem",
                  color: "#FFFFFF",
                  letterSpacing: "0.5px",
                }}
              >
                {userName}
              </Typography>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="22"
                viewBox="0 0 24 24"
                width="22"
                fill="#A5D6A7"
              >
                <path d="M0 0h24v24H0z" fill="none" />
                <path d="M12 4a8 8 0 100 16 8 8 0 000-16zm.5 9H11V7h1.5v5.25L16 14l-.75 1.23L12.5 13z" />
              </svg>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  fontSize: "1rem",
                  color: "#E8F5E9",
                  letterSpacing: "0.3px",
                }}
              >
                {currentTime}
              </Typography>
            </div>
          </div>

          <div>
            <IconButton onClick={handleOpenMenu} style={{ color: "white" }}>
              <Avatar sx={{ bgcolor: "#bcf8c8", color: "#2E7D32" }}>
                <AccountCircleIcon />
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleCloseMenu}
              PaperProps={{
                elevation: 4,
                sx: {
                  mt: 1.5,
                  borderRadius: 2,
                  minWidth: 160,
                },
              }}
            >
              <MenuItem onClick={handleChangePassword}>
                <ListItemIcon>
                  <LockResetIcon fontSize="small" />
                </ListItemIcon>
                Change Password
              </MenuItem>

              {isAdmin && (
                <MenuItem onClick={handleAdmin}>
                  <ListItemIcon>
                    <AdminPanelSettingsIcon fontSize="small" />
                  </ListItemIcon>
                  Admin
                </MenuItem>
              )}
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </div>
        </header>
      );
    }