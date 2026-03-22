import { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  Box,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Modal,
  TextField,
  MenuItem,
  Alert,
} from "@mui/material";

const statusOptions = ["Applied", "Under Review", "Interview", "Offer", "Rejected"];

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState(null); // for edit
  const [formData, setFormData] = useState({
    companyName: "",
    jobRole: "",
    platform: "",
    status: "",
    applicationDate: "",
    followUpDate: "",
    jobLink: "",
    notes: "",
  });
  const [alert, setAlert] = useState("");

  const token = localStorage.getItem("token");
  const apiUrl = "http://localhost:8080/jat/jobs";

  const fetchJobs = async () => {
    try {
      const res = await axios.get(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(res.data);
    } catch (err) {
      console.error(err);
      setAlert("Failed to fetch jobs");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // Open modal for Add/Edit
  const openModal = (job = null) => {
    if (job) {
      setCurrentJob(job);
      setFormData({
        companyName: job.companyName,
        jobRole: job.jobRole,
        platform: job.platform,
        status: job.status,
        applicationDate: job.applicationDate,
        followUpDate: job.followUpDate || "",
        jobLink: job.jobLink || "",
        notes: job.notes || "",
      });
    } else {
      setCurrentJob(null);
      setFormData({
        companyName: "",
        jobRole: "",
        platform: "",
        status: "",
        applicationDate: "",
        followUpDate: "",
        jobLink: "",
        notes: "",
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // Add/Edit submit
  const handleSubmit = async () => {
    try {
      if (currentJob) {
        // Edit
        await axios.put(`${apiUrl}/${currentJob.uuid}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Add
        await axios.post(apiUrl, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      fetchJobs();
      closeModal();
    } catch (err) {
      console.error(err);
      setAlert("Failed to save job");
    }
  };

  // Delete job
  const handleDelete = async (jobUuid) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await axios.delete(`${apiUrl}/${jobUuid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobs();
    } catch (err) {
      console.error(err);
      setAlert("Failed to delete job");
    }
  };

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          mt: 4,
          mb: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h4">Dashboard</Typography>
        <Box>
          <Button variant="outlined" color="secondary" sx={{ mr: 1 }} onClick={handleLogout}>
            Logout
          </Button>
          <Button variant="contained" color="primary" onClick={() => openModal()}>
            Add Job
          </Button>
        </Box>
      </Box>

      {alert && <Alert severity="error" sx={{ mb: 2 }}>{alert}</Alert>}

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Company</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Platform</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Application Date</TableCell>
            <TableCell>Follow Up</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {jobs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center">
                No jobs yet
              </TableCell>
            </TableRow>
          ) : (
            jobs.map((job) => (
              <TableRow key={job.uuid}>
                <TableCell>{job.companyName}</TableCell>
                <TableCell>{job.jobRole}</TableCell>
                <TableCell>{job.platform}</TableCell>
                <TableCell>{job.status}</TableCell>
                <TableCell>{job.applicationDate}</TableCell>
                <TableCell>{job.followUpDate || "-"}</TableCell>
                <TableCell>
                  <Button size="small" color="primary" onClick={() => openModal(job)}>
                    Edit
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    sx={{ ml: 1 }}
                    onClick={() => handleDelete(job.uuid)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

        <Modal open={modalOpen} onClose={closeModal}>
        <Box
            sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: 300, sm: 500 }, // responsive width
            bgcolor: "background.paper",
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
            maxHeight: "90vh",
            overflowY: "auto", // scroll if too tall
            }}
        >
            <Typography variant="h5" mb={3} textAlign="center">
            {currentJob ? "Edit Job Application" : "Add Job Application"}
            </Typography>

            <Box sx={{ display: "grid", gap: 2 }}>
            <TextField
                fullWidth
                label="Company Name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
            <TextField
                fullWidth
                label="Job Role"
                value={formData.jobRole}
                onChange={(e) => setFormData({ ...formData, jobRole: e.target.value })}
            />
            <TextField
                fullWidth
                label="Platform"
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
            />
            <TextField
                select
                fullWidth
                label="Status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
                {statusOptions.map((option) => (
                <MenuItem key={option} value={option}>
                    {option}
                </MenuItem>
                ))}
            </TextField>

            <Box sx={{ display: "flex", gap: 2 }}>
                <TextField
                type="date"
                label="Application Date"
                InputLabelProps={{ shrink: true }}
                value={formData.applicationDate}
                onChange={(e) => setFormData({ ...formData, applicationDate: e.target.value })}
                sx={{ flex: 1 }}
                />
                <TextField
                type="date"
                label="Follow Up Date"
                InputLabelProps={{ shrink: true }}
                value={formData.followUpDate}
                onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                sx={{ flex: 1 }}
                />
            </Box>

            <TextField
                fullWidth
                label="Job Link"
                value={formData.jobLink}
                onChange={(e) => setFormData({ ...formData, jobLink: e.target.value })}
            />
            <TextField
                fullWidth
                label="Notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />

            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
                <Button onClick={closeModal} variant="outlined">
                Cancel
                </Button>
                <Button onClick={handleSubmit} variant="contained" color="primary">
                {currentJob ? "Update" : "Add"}
                </Button>
            </Box>
            </Box>
        </Box>
        </Modal>
    </Container>
  );
}

export default Dashboard;