import {
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid,
    Stack,
    Typography,
  } from "@mui/material";
  
  import {
    Business,
    Email,
    Phone,
    LocationOn,
    Groups,
    FitnessCenter,
    CardMembership,
    Edit,
  } from "@mui/icons-material";
  
  import { useNavigate } from "react-router-dom";
  
  const GymDetails = () => {
    const navigate = useNavigate();
  
    const gym = {
      id: 1,
      gymName: "FitCoach Elite Gym",
      gymCode: "GYM001",
      owner: "Varun Kumar",
      email: "owner@fitcoach.com",
      phone: "9876543210",
      city: "Bangalore",
      state: "Karnataka",
      address: "MG Road",
      members: 525,
      branches: 4,
      trainers: 18,
      plan: "Premium",
      status: "Active",
    };
  
    return (
      <Box>
  
        <Box
          display="flex"
          justifyContent="space-between"
          mb={3}
        >
          <Typography
            variant="h4"
            fontWeight={700}
          >
            Gym Details
          </Typography>
  
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={() =>
              navigate(`/gyms/edit/${gym.id}`)
            }
          >
            Edit Gym
          </Button>
        </Box>
  
        <Grid container spacing={3}>
  
          {/* Profile */}
  
          <Grid item xs={12} lg={4}>
  
            <Card sx={{ borderRadius: 4 }}>
  
              <CardContent>
  
                <Stack
                  alignItems="center"
                  spacing={2}
                >
  
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: "#2563EB",
                      fontSize: 45,
                    }}
                  >
                    G
                  </Avatar>
  
                  <Typography
                    variant="h5"
                    fontWeight={700}
                  >
                    {gym.gymName}
                  </Typography>
  
                  <Chip
                    color="success"
                    label={gym.status}
                  />
  
                </Stack>
  
              </CardContent>
  
            </Card>
  
          </Grid>
  
          {/* Details */}
  
          <Grid item xs={12} lg={8}>
  
            <Card sx={{ borderRadius: 4 }}>
  
              <CardContent>
  
                <Typography
                  variant="h6"
                  mb={3}
                  fontWeight={700}
                >
                  Information
                </Typography>
  
                <Grid container spacing={3}>
  
                  <Grid item xs={12} md={6}>
                    <Stack
                      direction="row"
                      spacing={2}
                    >
                      <Business />
                      <Box>
                        <Typography
                          color="text.secondary"
                        >
                          Gym Code
                        </Typography>
  
                        <Typography
                          fontWeight={600}
                        >
                          {gym.gymCode}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
  
                  <Grid item xs={12} md={6}>
                    <Stack
                      direction="row"
                      spacing={2}
                    >
                      <Email />
                      <Box>
                        <Typography
                          color="text.secondary"
                        >
                          Email
                        </Typography>
  
                        <Typography
                          fontWeight={600}
                        >
                          {gym.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
  
                  <Grid item xs={12} md={6}>
                    <Stack
                      direction="row"
                      spacing={2}
                    >
                      <Phone />
  
                      <Box>
  
                        <Typography
                          color="text.secondary"
                        >
                          Phone
                        </Typography>
  
                        <Typography
                          fontWeight={600}
                        >
                          {gym.phone}
                        </Typography>
  
                      </Box>
  
                    </Stack>
                  </Grid>
  
                  <Grid item xs={12} md={6}>
  
                    <Stack
                      direction="row"
                      spacing={2}
                    >
                      <LocationOn />
  
                      <Box>
  
                        <Typography
                          color="text.secondary"
                        >
                          Location
                        </Typography>
  
                        <Typography
                          fontWeight={600}
                        >
                          {gym.city}, {gym.state}
                        </Typography>
  
                      </Box>
  
                    </Stack>
  
                  </Grid>
  
                </Grid>
  
                <Divider sx={{ my: 3 }} />
  
                <Grid container spacing={3}>
  
                  <Grid item xs={12} md={4}>
                    <Stack
                      alignItems="center"
                      spacing={1}
                    >
                      <Groups
                        color="primary"
                      />
  
                      <Typography
                        variant="h4"
                      >
                        {gym.members}
                      </Typography>
  
                      <Typography>
                        Members
                      </Typography>
  
                    </Stack>
                  </Grid>
  
                  <Grid item xs={12} md={4}>
                    <Stack
                      alignItems="center"
                      spacing={1}
                    >
                      <FitnessCenter
                        color="success"
                      />
  
                      <Typography
                        variant="h4"
                      >
                        {gym.trainers}
                      </Typography>
  
                      <Typography>
                        Trainers
                      </Typography>
  
                    </Stack>
                  </Grid>
  
                  <Grid item xs={12} md={4}>
                    <Stack
                      alignItems="center"
                      spacing={1}
                    >
                      <CardMembership
                        color="warning"
                      />
  
                      <Typography
                        variant="h4"
                      >
                        {gym.plan}
                      </Typography>
  
                      <Typography>
                        Subscription
                      </Typography>
  
                    </Stack>
                  </Grid>
  
                </Grid>
  
              </CardContent>
  
            </Card>
  
          </Grid>
  
        </Grid>
  
      </Box>
    );
  };
  
  export default GymDetails;