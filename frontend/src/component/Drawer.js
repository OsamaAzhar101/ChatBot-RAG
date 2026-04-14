import React, { useState, useEffect } from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Collapse,
} from "@mui/material";
import {
  Home as HomeIcon,
  BarChart as BarChartIcon,
  People as PeopleIcon,
  VpnKey as VpnKeyIcon,
  HelpOutline as HelpOutlineIcon,
  Settings as SettingsIcon,
  MenuBook as MenuBookIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { useSpring, animated } from "@react-spring/web";
import { useNavigate } from "react-router-dom";
import logo from "../logo.png"; 

const drawerWidth = 280;

const colors = {
  bg: "#4285F4",
  bgGradient: "linear-gradient(180deg, #2E7D32 0%, #4285F4 100%)",
  text: "#E8F0FE",
  textSub: "rgba(232, 240, 254, 0.7)",
  indicator: "#ffffff",
  hoverBg: "rgba(255, 255, 255, 0.1)",
  selectedBg: "rgba(255, 255, 255, 0.15)",
};

const tabs = [
  { key: "analytics", label: "Analytics", icon: <BarChartIcon /> },
  { key: "users", label: "Users", icon: <PeopleIcon /> },
  { key: "apikeys", label: "API Keys", icon: <VpnKeyIcon /> },
  {
    key: "faq",
    label: "FAQs",
    icon: <MenuBookIcon />,
    subTabs: [
      { key: "faq-management", label: "FAQs Management", icon: <HelpOutlineIcon /> },
      { key: "faq-unanswered", label: "UnAnswered Questions", icon: <HelpOutlineIcon /> },
    ],
  },
   
];

const AnimatedListItemButton = animated(ListItemButton);

const Sidebar = ({ selectedTab, setSelectedTab }) => {
  const [expanded, setExpanded] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const newExpanded = {};
    tabs.forEach((tab) => {
      if (tab.subTabs?.some((st) => st.key === selectedTab)) {
        newExpanded[tab.key] = true;
      }
    });
    setExpanded(newExpanded);
  }, [selectedTab]);

  const toggleExpand = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const Indicator = ({ active }) => {
    const style = useSpring({
      width: active ? 6 : 0,
      opacity: active ? 1 : 0,
      config: { tension: 210, friction: 20 },
    });
    return (
      <animated.div
        style={{
          ...style,
          height: 36,
          borderRadius: 12,
          backgroundColor: colors.indicator,
          marginRight: 6,
        }}
      />
    );
  };
  
   const handleLogout = async () => {
     try {
      await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user_name");
      localStorage.removeItem("user_role");
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleLogoClick = () => {
    navigate("/guavagpt");
  };
   

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          bgcolor: colors.bg,
          backgroundImage: colors.bgGradient,
          color: colors.text,
          fontFamily: "'Lato', sans-serif",
          fontWeight: 300,
          pt: 2,
          boxShadow: "2px 0 12px rgba(0,0,0,0.12)",
          overflowX: "hidden",
          overflowY: "hidden", // Prevent scroll bar
        },
      }}
    >
      <Box
        sx={{
          px: 3,
          mb: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          cursor: "pointer",
          userSelect: "none",
        }}
        onClick={handleLogoClick}
      >
        <Box
          component="img"
          src={logo}
          alt="Logo"
          sx={{
            width: 60,
            height: 60,
            mb: 1,
            borderRadius: "50%",
            boxShadow: "0 2px 2px rgba(0, 0, 1, 0.2)",
          }}
        />
        <Typography
          variant="h6"
          sx={{ fontWeight: 400, letterSpacing: 1.5, color: colors.indicator }}
        >
          GuavaGPT
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.2)", mx: 2, mb: 1 }} />

      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <List sx={{ px: 1, flexGrow: 1 }}>
          {tabs.map(({ key, label, icon, subTabs }) => {
            const isParentSelected =
              selectedTab === key || subTabs?.some((st) => st.key === selectedTab);
            const isExpanded = expanded[key] || false;

            return (
              <Box key={key}>
                <AnimatedListItemButton
                  onClick={() => (subTabs ? toggleExpand(key) : setSelectedTab(key))}
                  selected={selectedTab === key && !subTabs}
                  sx={{
                    pl: 3,
                    mb: 0.5,
                    borderRadius: 2,
                    bgcolor: selectedTab === key && !subTabs ? colors.selectedBg : "transparent",
                    color: colors.text,
                    transition: "all 0.3s ease",
                    "&:hover": {
                      bgcolor: colors.hoverBg,
                      transform: "translateX(4px) scale(1.03)",
                    },
                  }}
                >
                  <Indicator active={selectedTab === key && !subTabs} />
                  <ListItemIcon sx={{ color: colors.text, minWidth: 36, pr: 1 }}>{icon}</ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 300, fontSize: 15 }} />
                  {subTabs &&
                    (isExpanded ? (
                      <ExpandLessIcon sx={{ color: colors.text }} />
                    ) : (
                      <ExpandMoreIcon sx={{ color: colors.text }} />
                    ))}
                </AnimatedListItemButton>

                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List sx={{ pl: 6 }}>
                    {subTabs?.map(({ key: skey, label: slabel, icon: sicon }) => (
                      <ListItemButton
                        key={skey}
                        onClick={() => setSelectedTab(skey)}
                        selected={selectedTab === skey}
                        sx={{
                          pl: 2,
                          mb: 0.3,
                          borderRadius: 2,
                          color: colors.textSub,
                          bgcolor: selectedTab === skey ? colors.selectedBg : "transparent",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            bgcolor: colors.hoverBg,
                            transform: "translateX(4px) scale(1.02)",
                          },
                        }}
                      >
                        <ListItemIcon sx={{ color: colors.textSub, minWidth: 36, pr: 1 }}>
                          {sicon}
                        </ListItemIcon>
                        <ListItemText
                          primary={slabel}
                          primaryTypographyProps={{ fontWeight: 300, fontSize: 14 }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              </Box>
            );
          })}
        </List>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.2)", mx: 2, my: 1 }} />

        <List sx={{ px: 2, pb: 2 }}>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              pl: 3,
              borderRadius: 2,
              color: colors.text,
              transition: "all 0.3s ease",
              "&:hover": { bgcolor: colors.hoverBg, transform: "translateX(4px) scale(1.03)" },
            }}
          >
            <ListItemIcon sx={{ color: colors.text, minWidth: 36, pr: 1 }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText
              primary="Logout"
              primaryTypographyProps={{ fontWeight: 300, fontSize: 15 }}
            />
          </ListItemButton>
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
