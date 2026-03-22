import { useState } from "react";
import { TextField, Button, Container, Typography, Box, Paper } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      const res = await axios.post("http://localhost:8080/jat/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data || "Login failed");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <Paper elevation={6} sx={{ p: 5, width: "100%", borderRadius: 3 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <Typography variant="h4" textAlign="center" mb={2}>
            Welcome Back
          </Typography>

          <TextField
            label="Email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <TextField
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
          />

          <Button
            variant="contained"
            color="primary"
            fullWidth
            sx={{ py: 1.5, fontSize: "16px" }}
            onClick={handleLogin}
          >
            Login
          </Button>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Don’t have an account?{" "}
            <span
                style={{ color: "#1976d2", cursor: "pointer" }}
                onClick={() => navigate("/register")}
            >
                Register
            </span>
            </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default Login;