import React, { useState , useEffect } from "react";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Stack,
  CssBaseline,
  Divider,
  Tooltip,
} from "@mui/material";
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { RotateCcw } from "lucide-react"; // 👈 Make sure to import the icon
import { FiRefreshCw } from 'react-icons/fi';
import { FaUsers, FaQuestionCircle, FaMoneyBillWave, FaCogs,FaBook  } from 'react-icons/fa';
import FAQInfoCard from "./FAQInfoCard.js"
import ApiKeyUsageCard from "./ApiKeyCardStyles.js"
// import ApiKeyCard from './StatCard.js';
import PendingQuestionsCard from "./pendingCardStyles.js"
import { FaKey,  FaClipboardList } from 'react-icons/fa';
import StatCard from "./StatCard.js";
import UserInfoCard from "./UserInfoCard .js"
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import PeopleIcon from "@mui/icons-material/People";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import BarChartIcon from "@mui/icons-material/BarChart";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import MergeTypeIcon from "@mui/icons-material/MergeType";
import SidebarDrawer from "./Drawer"; // adjust path if needed
import UserManagement from "./UserManagement"; // adjust the path if needed
import ApiKeyManagement from "./ApiKeyManagement.js";
import FaqManagement from "./FaqManagement.js";
import UnansweredFaqs from "./UnansweredFaqs.js";
 import GuavaGPT from "./GuavaGPT.js";
import { useNavigate } from "react-router-dom";

const drawerWidth = 260;
const primaryColor = "#4285F4"; // olive green dark
const hoverColor = "#4285F4"; // olive green lighter
const backgroundColor = "#ffffff"; // very light olive/cream background
const white = "#ffffff";



export default function ModernDashboard() {
  const [selectedTab, setSelectedTab] = useState("analytics");
  const [searchText, setSearchText] = useState("");
 

   
  
const resetFilters = () => {
  setSearchText("");
  setAskerFilter("");
  setCategoryFilter("All");
  setSortOrder("newest");
};


const categories = [
  "All",
  "Password",
  "Integration",
  "Mobile App",
  "API",
  "Customization",
  "Support",
];

const modules = ["Module 1", "Module 2", "Module 3"]; // Replace with your actual module names


const navigate = useNavigate();
const handleChatbotClick = () => {
  setSelectedTab("guavaGpt");
  navigate("/admin"); // Assuming this is where selectedTab rendering occurs
};
 const [categoryFilter, setCategoryFilter] = useState("All");


const [askerFilter, setAskerFilter] = useState("");
const [sortOrder, setSortOrder] = useState("newest"); 
    const [unansweredQuestions, setUnansweredQuestions] = useState([]);


      useEffect(() => {
  if (selectedTab === "analytics") {  // or whichever tab you want
    const fetchUnansweredQuestions = async () => {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        console.error("No access token found");
        return;
      }

      try {
        const response = await fetch(`/api/questions?ts=${Date.now()}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        const filtered = data.filter(
          (q) =>
            (!q.answerEn || q.answerEn.trim() === "") &&
            (!q.answerMy || q.answerMy.trim() === "")
        );

        const formatted = filtered.map((q) => ({
          id: q.id,
          question: q.questionEn || q.questionMy || "No question text",
          date: new Date(q.askedAt).toISOString().split("T")[0],
          askedBy: q.askedBy,
          category: q.category,
        }));

        setUnansweredQuestions(formatted);
      } catch (err) {
        console.error("Failed to fetch unanswered questions:", err);
      }
    };

    fetchUnansweredQuestions();
  }
}, [selectedTab]);

    
       

 const filteredQuestions = unansweredQuestions
    .filter((q) => q.question.toLowerCase().includes(searchText.toLowerCase()))
    .filter((q) => q.askedBy.toLowerCase().includes(askerFilter.toLowerCase()))
    .filter((q) => (categoryFilter === "All" ? true : q.category === categoryFilter))
    .sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });




  return (
  <Box
  sx={{
    display: "flex",
    bgcolor: backgroundColor,
    height: "100vh",
    overflowY: "hidden",
    scrollBehavior: "smooth",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  }}
>
  <CssBaseline />
  <div style={{ display: "flex", height: "100%" }}>
    <SidebarDrawer selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
    <main style={{ flexGrow: 1, height: "100%", overflowY: "hidden" }}>
      {/* content */}
    </main>
  </div>

      <Box
        sx={{
          flexGrow: 1,
          p: 4,
          overflowY: "auto",
          scrollBehavior: "smooth",
          scrollbarWidth: "thin",
          scrollbarColor: `${hoverColor} transparent`,
          "&::-webkit-scrollbar": {
            width: 8,
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: hoverColor,
            borderRadius: 4,
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
        }}
      >
        
 
       {selectedTab === "users" && <UserManagement />}
       {selectedTab === "apikeys" && <ApiKeyManagement />}
       {selectedTab === "faq-management" && <FaqManagement/>}

       {selectedTab === "faq-unanswered" && <UnansweredFaqs/>}
 
        {selectedTab === "analytics" && (
          <>
            <Typography
              variant="h5"
              fontWeight={700}
              mb={2}
              sx={{ color: primaryColor, letterSpacing: 1 }}
            >
              Analytics Overview
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 4,
                mb: 4,
              }}
            >
            
<div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
  <ApiKeyUsageCard used={45} available={30} exhausted={25} />
<UserInfoCard/>
      <FAQInfoCard />
 </div>
           </Box>

 <Stack
  direction="row"
  spacing={2}
  sx={{
    mb: 2,
    maxWidth: 1000,
    flexWrap: "wrap",
    alignItems: "center",   // vertically center inputs
  }}
>
  <TextField
    label="Search Questions"
    size="small"
    variant="outlined"
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
    sx={{
      flexGrow: 1,
      minWidth: 220,
      maxWidth: 300,
      "& .MuiOutlinedInput-root": {
        "& fieldset": { borderColor: "#4285F4" },
        "&:hover fieldset": { borderColor: "#6ea0f9" },
        "&.Mui-focused fieldset": { borderColor: "#1a73e8" },
      },
    }}
  />

    <FormControl size="small" sx={{ minWidth: 160, maxWidth: 180 }}>
    <InputLabel
      id="module-filter-label"
      sx={{ color: "#4285F4", "&.Mui-focused": { color: "#1a73e8" } }}
    >
      Filter by Module
    </InputLabel>
    <Select
      labelId="module-filter-label"
      value={categoryFilter}
      label="Filter by Module"
      onChange={(e) => setCategoryFilter(e.target.value)}
      sx={{
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#4285F4" },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6ea0f9" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#1a73e8" },
        color: "#4a4a4a",
        ".MuiSelect-icon": { color: "#4285F4" },
      }}
      MenuProps={{
        PaperProps: { sx: { bgcolor: "#e8f0fe", color: "#4a4a4a" } },
      }}
    >
      {modules.map((cat) => (
        <MenuItem key={cat} value={cat} sx={{ "&:hover": { bgcolor: "#cde1ff" } }}>
          {cat}
        </MenuItem>
      ))}
    </Select>
  </FormControl>

  <FormControl size="small" sx={{ minWidth: 160, maxWidth: 180 }}>
    <InputLabel
      id="category-filter-label"
      sx={{ color: "#4285F4", "&.Mui-focused": { color: "#1a73e8" } }}
    >
      Filter by Category
    </InputLabel>
    <Select
      labelId="category-filter-label"
      value={categoryFilter}
      label="Filter by Category"
      onChange={(e) => setCategoryFilter(e.target.value)}
      sx={{
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#4285F4" },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6ea0f9" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#1a73e8" },
        color: "#4a4a4a",
        ".MuiSelect-icon": { color: "#4285F4" },
      }}
      MenuProps={{
        PaperProps: { sx: { bgcolor: "#e8f0fe", color: "#4a4a4a" } },
      }}
    >
      {categories.map((cat) => (
        <MenuItem key={cat} value={cat} sx={{ "&:hover": { bgcolor: "#cde1ff" } }}>
          {cat}
        </MenuItem>
      ))}
    </Select>
  </FormControl>

  <FormControl size="small" sx={{ minWidth: 160, maxWidth: 180 }}>
    <InputLabel
      id="sort-order-label"
      sx={{ color: "#4285F4", "&.Mui-focused": { color: "#1a73e8" } }}
    >
      Sort by Date
    </InputLabel>
    <Select
      labelId="sort-order-label"
      value={sortOrder}
      label="Sort by Date"
      onChange={(e) => setSortOrder(e.target.value)}
      sx={{
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#4285F4" },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6ea0f9" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#1a73e8" },
        color: "#4a4a4a",
        ".MuiSelect-icon": { color: "#4285F4" },
      }}
      MenuProps={{
        PaperProps: { sx: { bgcolor: "#e8f0fe", color: "#4a4a4a" } },
      }}
    >
      <MenuItem value="newest" sx={{ "&:hover": { bgcolor: "#cde1ff" } }}>
        Newest First
      </MenuItem>
      <MenuItem value="oldest" sx={{ "&:hover": { bgcolor: "#cde1ff" } }}>
        Oldest First
      </MenuItem>
    </Select>
  </FormControl>

  <Button
    variant="outlined"
    onClick={resetFilters}
    startIcon={<FiRefreshCw size={18} />}
    sx={{
      whiteSpace: "nowrap",
      minWidth: 120,
      borderColor: "#4285F4",
      color: "#4285F4",
      "&:hover": {
        borderColor: "#1a73e8",
        backgroundColor: "rgba(26, 115, 232, 0.1)",
      },
    }}
  >
    Reset Filters
  </Button>
</Stack>




         {/* Unanswered Questions List */}
<Box
  sx={{
    maxHeight: 285,
    overflowY: "auto",
    bgcolor: "background.paper",  // use design token for background white
    borderRadius: 4,
    p: 3,
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    scrollbarWidth: "thin",
    scrollbarColor: `${hoverColor} transparent`,
    "&::-webkit-scrollbar": {
      width: 8,
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: hoverColor,
      borderRadius: 4,
      transition: "background-color 0.3s ease",
    },
    "&::-webkit-scrollbar-thumb:hover": {
      backgroundColor: "primary.main",  // design token primary color
    },
    "&::-webkit-scrollbar-track": {
      backgroundColor: "transparent",
    },
  }}
>
  {filteredQuestions.length === 0 ? (
    <Typography
      sx={{
        fontStyle: "italic",
        color: "success.main",  // instead of #6b8e23 (olive green)
        textAlign: "center",
        mt: 5,
        fontWeight: 600,
        fontSize: 16,
      }}
    >
      No unanswered questions found.
    </Typography>
  ) : (
    filteredQuestions.map(({ id, question, date, askedBy }, index) => (
      <Box
        key={id}
        sx={{
          mb: 3,
          p: 2.5,
          bgcolor: "background.default",  // use design token instead of #f0f3e8
          borderRadius: 3,
          boxShadow: "0 2px 10px rgba(85,107,47,0.15)", // keep for subtle shadow, you can swap color tokens if needed
          transition: "transform 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease",
          opacity: 0,
          animation: `fadeInUp 0.5s ease forwards`,
          animationDelay: `${index * 0.1}s`,
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: "0 8px 20px rgba(85,107,47,0.3)", // same as above, adjust if you want
            bgcolor: "action.hover", // design token for hover background
          },
          "@keyframes fadeInUp": {
            "0%": { opacity: 0, transform: "translateY(20px)" },
            "100%": { opacity: 1, transform: "translateY(0)" },
          },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography
              fontWeight={700}
              sx={{ fontSize: 18, color: "primary.main", mb: 0.5 }} // use primary color token
            >
              {question}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"  // use secondary text token
              sx={{ fontStyle: "italic" }}
            >
              Asked by <strong>{askedBy}</strong> on {date}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            {/* <Tooltip title="Answer this question">
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircleIcon />}
                sx={{
                  color: "primary.main",
                  borderColor: "primary.main",
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "primary.main",
                    color: "background.paper",
                  },
                }}
                onClick={() => alert(`Answer question ID ${id}`)}
              >
                Answer it
              </Button>
            </Tooltip>

            <Tooltip title="Drop this question">
              <Button
                size="small"
                variant="outlined"
                startIcon={<CancelIcon />}
                sx={{
                  color: "error.main",
                  borderColor: "error.main",
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "error.main",
                    color: "background.paper",
                  },
                }}
                onClick={() => alert(`Drop question ID ${id}`)}
              >
                Drop it
              </Button>
            </Tooltip> */}
          </Stack>
        </Box>
      </Box>
    ))
  )}
</Box>



          </>
        )}
      </Box>
    </Box>
  );
}
