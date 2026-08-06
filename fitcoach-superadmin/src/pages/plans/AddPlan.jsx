import {
    Box,
    Paper,
    Typography,
    Grid,
    TextField,
    Button,
    MenuItem,
  } from "@mui/material";
  
  const AddPlan = () => {
    return (
      <Paper
        sx={{
          p: 4,
          borderRadius: 4,
        }}
      >
        <Typography
          variant="h4"
          mb={4}
        >
          Add Plan
        </Typography>
  
        <Grid container spacing={3}>
  
          <Grid item xs={12} md={6}>
            <TextField
              label="Plan Name"
            />
          </Grid>
  
          <Grid item xs={12} md={6}>
            <TextField
              label="Price"
              type="number"
            />
          </Grid>
  
          <Grid item xs={12} md={6}>
            <TextField
              label="Duration (Days)"
              type="number"
            />
          </Grid>
  
          <Grid item xs={12} md={6}>
            <TextField
              select
              label="Status"
              defaultValue="Active"
            >
              <MenuItem value="Active">
                Active
              </MenuItem>
  
              <MenuItem value="Inactive">
                Inactive
              </MenuItem>
  
            </TextField>
          </Grid>
  
          <Grid item xs={12}>
            <TextField
              multiline
              rows={4}
              label="Description"
            />
          </Grid>
  
          <Grid item xs={12}>
            <Button
              variant="contained"
              size="large"
            >
              Save Plan
            </Button>
          </Grid>
  
        </Grid>
  
      </Paper>
    );
  };
  
  export default AddPlan;