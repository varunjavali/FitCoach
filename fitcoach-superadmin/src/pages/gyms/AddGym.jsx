import { useState } from "react";

import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Avatar,
  Divider,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";

const steps = [
  "Gym Information",
  "Owner Information",
  "Address",
  "Subscription",
];

const AddGym = () => {
  const [activeStep, setActiveStep] = useState(0);

  const nextStep = () =>
    setActiveStep((prev) => prev + 1);

  const backStep = () =>
    setActiveStep((prev) => prev - 1);

  return (
    <Paper
      sx={{
        p: 4,
        borderRadius: 4,
      }}
    >
      <Typography
        variant="h4"
        fontWeight={700}
        mb={4}
      >
        Register New Gym
      </Typography>

      <Stepper
        activeStep={activeStep}
        sx={{
          mb: 5,
        }}
      >
        {steps.map((step) => (
          <Step key={step}>
            <StepLabel>{step}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* STEP 1 */}

      {activeStep === 0 && (
        <Grid container spacing={3}>

          <Grid item xs={12} md={6}>
            <TextField
              label="Gym Name"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Gym Code"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="GST Number"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="PAN Number"
            />
          </Grid>

          <Grid item xs={12}>
            <Typography
              fontWeight={600}
              mb={2}
            >
              Gym Logo
            </Typography>

            <Avatar
              sx={{
                width: 90,
                height: 90,
                mb: 2,
              }}
            />

            <Button
              startIcon={
                <CloudUploadIcon />
              }
              variant="outlined"
            >
              Upload Logo
            </Button>

          </Grid>

        </Grid>
      )}

      {/* STEP 2 */}

      {activeStep === 1 && (

        <Grid container spacing={3}>

          <Grid item xs={12} md={6}>
            <TextField
              label="Owner Name"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Email"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Phone"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              label="Password"
              type="password"
            />
          </Grid>

        </Grid>

      )}

      {/* STEP 3 */}

      {activeStep === 2 && (

        <Grid container spacing={3}>

          <Grid item xs={12}>
            <TextField
              label="Address"
              multiline
              rows={3}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              label="City"
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              label="State"
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              label="Pincode"
            />
          </Grid>

        </Grid>

      )}

      {/* STEP 4 */}

      {activeStep === 3 && (

        <Grid container spacing={3}>

          <Grid item xs={12} md={6}>
            <TextField
              select
              label="Subscription Plan"
            >
              <MenuItem value="Basic">
                Basic
              </MenuItem>

              <MenuItem value="Premium">
                Premium
              </MenuItem>

              <MenuItem value="Enterprise">
                Enterprise
              </MenuItem>

            </TextField>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              type="date"
              label="Start Date"
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>

        </Grid>

      )}

      <Divider sx={{ my: 4 }} />

      <Box
        display="flex"
        justifyContent="space-between"
      >
        <Button
          disabled={activeStep === 0}
          onClick={backStep}
        >
          Back
        </Button>

        {activeStep ===
        steps.length - 1 ? (
          <Button
            variant="contained"
          >
            Create Gym
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={nextStep}
          >
            Next
          </Button>
        )}
      </Box>

    </Paper>
  );
};

export default AddGym;