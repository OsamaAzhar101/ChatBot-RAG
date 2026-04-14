import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  TextField,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TableSortLabel,
  Button,
  Modal,
  Backdrop,
  Fade,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { Search } from "@mui/icons-material";

const colors = {
  background: "#fff",
  paperBg: "#dddfe0",
  text: "#4285F4",
};

const headCells = [
  { id: "no", label: "No", sortable: true },
  { id: "questionEn", label: "Question Eng", sortable: false },
    { id: "questionMy", label: "Question Mal", sortable: false },

  { id: "asker", label: "Asked By", sortable: true },
  { id: "askedAd", label: "Asked At", sortable: true },
  { id: "actions", label: "Actions", sortable: false },
];

const UnansweredFaqs = () => {
  const [faqs, setFaqs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("no");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);

  const [openModal, setOpenModal] = useState(false);
  const [faqToAnswer, setFaqToAnswer] = useState(null);

  // KB DTO fields state:
  const [module, setModule] = useState("");
  const [category, setCategory] = useState("");
  const [intentTag, setIntentTag] = useState("");
  const [questionEn, setQuestionEn] = useState("");
  const [answerEn, setAnswerEn] = useState("");
  const [questionMy, setQuestionMy] = useState("");
  const [answerMy, setAnswerMy] = useState("");
  const [altPhrases, setAltPhrases] = useState("");
  const [status, setStatus] = useState("answered");
  const [version, setVersion] = useState("1.0");
  const [sourceRef, setSourceRef] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");

        if (!accessToken) {
          console.error("No access token found in localStorage.");
          return;
        }

        const response = await axios.get(
          `/api/questions`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const mappedFaqs = response.data.map((faq) => ({
          id: faq.id,
          questionEn: faq.questionEn,
          questionMy: faq.questionMy,
          asker: faq.askedBy,
          askedAd: faq.askedAt,
        }));

        setFaqs(mappedFaqs);
      } catch (error) {
        console.error("Failed to fetch FAQs:", error);
      }
    };

    fetchFaqs();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };
const filteredFaqs = useMemo(() => {
  return faqs
    .filter((faq) => {
      const question = faq.questionEn || faq.questionMy || "";
      return question.toLowerCase().includes(debouncedSearch.toLowerCase());
    })
    .sort((a, b) => {
      let aVal = a[orderBy];
      let bVal = b[orderBy];

      if (orderBy === "no") {
        aVal = faqs.indexOf(a);
        bVal = faqs.indexOf(b);
      }

      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();

      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });
}, [faqs, debouncedSearch, order, orderBy]);


  const paginatedFaqs = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredFaqs.slice(start, start + rowsPerPage);
  }, [filteredFaqs, page, rowsPerPage]);

  const handleAnswer = (faq) => {
    setFaqToAnswer(faq);

    // Prefill the question field from the FAQ to answer
    setQuestionEn(faq.questionEn);
    setQuestionMy(faq.questionMy);
    // Clear other inputs
    setModule("");
    setCategory("");
    setIntentTag("");
    setAnswerEn("");
     setAnswerMy("");
    setAltPhrases("");
    setStatus("answered");
    setVersion("1.0");
    setSourceRef("");
    setVideoUrl("");

    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setFaqToAnswer(null);

    // Reset all inputs
    setModule("");
    setCategory("");
    setIntentTag("");
    setQuestionEn("");
    setAnswerEn("");
    setQuestionMy("");
    setAnswerMy("");
    setAltPhrases("");
    setStatus("answered");
    setVersion("1.0");
    setSourceRef("");
    setVideoUrl("");
  };

  const handleSubmitAnswer = async () => {
    setLoading(true);
    const token = localStorage.getItem("access_token");

    if (!token) {
      console.error("No access token found in localStorage.");
      setLoading(false);
      return;
    }

    const kb = {
      module,
      category,
      intentTag,
      questionEn,
      answerEn,
      questionMy,
      answerMy,
      altPhrases,
      status,
      version,
      lastUpdated: new Date().toISOString(),
      sourceRef,
      videoUrl,
    };

    try {
      const response = await axios.post(
        `/api/v1/kb`,
        kb,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Answer added successfully:", response.data);
      setFaqs((prevFaqs) => prevFaqs.filter((f) => f.id !== faqToAnswer.id));
      handleCloseModal();
    } catch (error) {
      console.error("Failed to submit the answer:", error);
    }
    setLoading(false);
  };


  const handleDropAnswer = async (faqId) => {
  setLoading(true);
  const token = localStorage.getItem("access_token");

  if (!token) {
    console.error("No access token found in localStorage.");
    setLoading(false);
    return;
  }

  try {
    const response = await axios.delete(
      `/api/questions/${faqId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("Answer dropped successfully:", response.data);
    // Remove the FAQ from the local state list
    setFaqs((prevFaqs) => prevFaqs.filter((faq) => faq.id !== faqId));
  } catch (error) {
    console.error("Failed to drop the answer:", error);
  }

  setLoading(false);
};

  return (
    <Box sx={{ p: 3, background: colors.background, minHeight: "100vh" }}>
    <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: '#4285F4' }}>
  Awaiting Answers
</Typography>

 
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        mb={3}
      >
        <TextField
          size="small"
          variant="outlined"
          placeholder="Search Question"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{ startAdornment: <Search color="primary" /> }}
          sx={{ width: "400px" }}
        />
      </Stack>

      <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
        <Table size="small">
          <TableHead sx={{ backgroundColor: colors.paperBg }}>
            <TableRow>
              {headCells.map((headCell) => (
                <TableCell
                  key={headCell.id}
                  align={headCell.id === "no" ? "center" : "left"}
                  sortDirection={orderBy === headCell.id ? order : false}
                  sx={{ fontWeight: 700, color: colors.text }}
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
            {paginatedFaqs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={headCells.length} align="center">
                  No FAQs found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedFaqs.map((faq, index) => (
                <TableRow key={faq.id} hover>
                  <TableCell align="center">
                    {page * rowsPerPage + index + 1}
                  </TableCell>
                  <TableCell>{faq.questionEn}</TableCell>
                   <TableCell>{faq.questionMy}</TableCell>

                  <TableCell>{faq.asker}</TableCell>
                  <TableCell>{faq.askedAd}</TableCell>
                 <TableCell>
  <Stack direction="row" spacing={1}>
    <Button
      size="small"
      variant="contained"
      color="primary"
      onClick={() => handleAnswer(faq)}
    >
      Answer
    </Button>
   <Button
  size="small"
  variant="outlined"
  color="error"
  onClick={() => handleDropAnswer(faq.id)}
>
  Drop
</Button>
  </Stack>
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
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Rows per page"
        />
      </TableContainer>

      {/* Modal for Answering FAQ */}
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 500 }}
        aria-labelledby="answer-faq-modal-title"
        aria-describedby="answer-faq-modal-description"
      >
        <Fade in={openModal}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 600,
              bgcolor: "background.paper",
              boxShadow: 24,
              p: 4,
              borderRadius: 2,
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <Typography
              id="answer-faq-modal-title"
              variant="h6"
              component="h2"
              mb={2}
            >
              Answer Question
            </Typography>

            {/* Module */}
            <TextField
              fullWidth
              label="Module"
              value={module}
              onChange={(e) => setModule(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* Category */}
            <TextField
              fullWidth
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* Intent Tag */}
            <TextField
              fullWidth
              label="Intent Tag"
              value={intentTag}
              onChange={(e) => setIntentTag(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* Question (English) */}
            <TextField
              fullWidth
              label="Question (English)"
              value={questionEn}
              onChange={(e) => setQuestionEn(e.target.value)}
              margin="normal"
              size="small"
              multiline
              minRows={2}
            />

            {/* Answer (English) */}
            <TextField
              fullWidth
              label="Answer (English)"
              value={answerEn}
              onChange={(e) => setAnswerEn(e.target.value)}
              margin="normal"
              size="small"
              multiline
              minRows={3}
            />

            {/* Question (Malay) */}
            <TextField
              fullWidth
              label="Question (Malay)"
              value={questionMy}
              onChange={(e) => setQuestionMy(e.target.value)}
              margin="normal"
              size="small"
              multiline
              minRows={2}
            />

            {/* Answer (Malay) */}
            <TextField
              fullWidth
              label="Answer (Malay)"
              value={answerMy}
              onChange={(e) => setAnswerMy(e.target.value)}
              margin="normal"
              size="small"
              multiline
              minRows={3}
            />

            {/* Alternative Phrases */}
            <TextField
              fullWidth
              label="Alternative Phrases (comma separated)"
              value={altPhrases}
              onChange={(e) => setAltPhrases(e.target.value)}
              margin="normal"
              size="small"
              multiline
              minRows={2}
            />

            {/* Status */}
            <FormControl fullWidth margin="normal" size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={status}
                label="Status"
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="answered">Answered</MenuItem>
                <MenuItem value="unanswered">Unanswered</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
              </Select>
            </FormControl>

            {/* Version */}
            <TextField
              fullWidth
              label="Version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* Source Reference */}
            <TextField
              fullWidth
              label="Source Reference"
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* Video URL */}
            <TextField
              fullWidth
              label="Video URL"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              margin="normal"
              size="small"
            />

            <Stack direction="row" justifyContent="flex-end" spacing={2} mt={3}>
              <Button onClick={handleCloseModal} color="secondary" variant="outlined">
                Cancel
              </Button>
              <Button
                onClick={handleSubmitAnswer}
                variant="contained"
                color="primary"
                disabled={loading || !questionEn || !answerEn}
              >
                {loading ? <CircularProgress size={24} /> : "Submit"}
              </Button>
            </Stack>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
};

export default UnansweredFaqs;
