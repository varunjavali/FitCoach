import {
    Card,
    CardContent,
    Typography,
    Box,
  } from "@mui/material";
  
  import { motion } from "framer-motion";
  
  const MotionCard = motion(Card);
  
  const StatCard = ({
    title,
    value,
    icon,
    color = "#2563EB",
  }) => {
    return (
      <MotionCard
        whileHover={{
          y: -5,
          scale: 1.02,
        }}
        transition={{
          duration: 0.25,
        }}
        sx={{
          borderRadius: 4,
          boxShadow:
            "0 8px 24px rgba(15,23,42,0.08)",
          height: "100%",
        }}
      >
        <CardContent>
  
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Box>
  
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {title}
              </Typography>
  
              <Typography
                variant="h4"
                fontWeight={700}
                mt={1}
              >
                {value}
              </Typography>
  
            </Box>
  
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                bgcolor: `${color}15`,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
  
                "& svg": {
                  color: color,
                  fontSize: 32,
                },
              }}
            >
              {icon}
            </Box>
  
          </Box>
  
        </CardContent>
      </MotionCard>
    );
  };
  
  export default StatCard;