import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Checkbox,
  FormControlLabel,
  CircularProgress,
} from "@mui/material";

import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  FitnessCenter,
} from "@mui/icons-material";

import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const response =
        await authService.login(
          data.email,
          data.password
        );
        console.log("LOGIN RESPONSE", response);

      login(response.token);

      toast.success("Login Successful");

      navigate("/dashboard");

    } catch (error) {

      console.log(error);
    
      console.log(error.response);
    
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Login Failed"
      );
    
    }finally {

      setLoading(false);

    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#2563EB,#0EA5E9)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          width: "100%",
          maxWidth: 430,
          borderRadius: 5,
          p: 5,
        }}
      >
        <Box
          display="flex"
          justifyContent="center"
          mb={2}
        >
          <FitnessCenter
            sx={{
              fontSize: 60,
              color: "primary.main",
            }}
          />
        </Box>

        <Typography
          variant="h4"
          align="center"
          fontWeight={700}
        >
          FitCoach ERP
        </Typography>

        <Typography
          align="center"
          color="text.secondary"
          mb={4}
        >
          Super Admin Login
        </Typography>

        <form
          onSubmit={handleSubmit(onSubmit)}
        >
          <TextField
            label="Email Address"
            margin="normal"
            {...register("email", {
              required: "Email is required",
            })}
            error={!!errors.email}
            helperText={
              errors.email?.message
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Password"
            margin="normal"
            type={
              showPassword
                ? "text"
                : "password"
            }
            {...register("password", {
              required:
                "Password is required",
            })}
            error={!!errors.password}
            helperText={
              errors.password?.message
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),

              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                  >
                    {showPassword ? (
                      <VisibilityOff />
                    ) : (
                      <Visibility />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mt={2}
          >
            <FormControlLabel
              control={<Checkbox />}
              label="Remember Me"
            />

            <Link
              to="/forgot-password"
              style={{
                textDecoration: "none",
                color: "#2563EB",
                fontWeight: 600,
              }}
            >
              Forgot Password?
            </Link>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{
              mt: 3,
              py: 1.5,
            }}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress
                size={24}
                color="inherit"
              />
            ) : (
              "Login"
            )}
          </Button>
        </form>

        <Typography
          align="center"
          mt={4}
          color="text.secondary"
        >
          © {new Date().getFullYear()} FitCoach ERP
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;