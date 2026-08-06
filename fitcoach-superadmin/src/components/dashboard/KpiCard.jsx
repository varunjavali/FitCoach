import { Card, CardContent, Typography, Stack, Box, Skeleton, Chip } from "@mui/material";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import CountUp from "react-countup";

const trendStyles = {
  up: { color: "#15803D", bg: "#DCFCE7", Icon: ArrowUpwardRoundedIcon },
  down: { color: "#B91C1C", bg: "#FEE2E2", Icon: ArrowDownwardRoundedIcon },
  flat: null,
};

const KpiCard = ({
  title,
  value,
  numericValue,
  formattingFn,
  icon,
  gradient = ["#2563EB", "#3B82F6"],
  subtitle,
  trend, // { direction: 'up' | 'down' | 'flat', percent: number }
  loading,
}) => {
  const trendStyle = trend ? trendStyles[trend.direction] : null;

  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
        overflow: "hidden",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 12px 28px rgba(15,23,42,0.14)",
        },
      }}
    >
      {/* Signature accent bar */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})`,
        }}
      />

      <CardContent sx={{ pt: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontWeight: 700,
              letterSpacing: 0.6,
              textTransform: "uppercase",
              fontSize: "0.7rem",
            }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]})`,
              color: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexShrink: 0,
              boxShadow: `0 6px 16px ${gradient[0]}40`,
              "& svg": { fontSize: 22 },
            }}
          >
            {icon}
          </Box>
        </Stack>

        {loading ? (
          <Skeleton variant="text" width="65%" height={46} sx={{ mt: 1 }} />
        ) : (
          <Typography variant="h4" fontWeight={800} sx={{ mt: 1.5, letterSpacing: -0.5 }}>
            {typeof numericValue === "number" ? (
              <CountUp end={numericValue} duration={1.1} formattingFn={formattingFn} />
            ) : (
              value
            )}
          </Typography>
        )}

        <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.75, minHeight: 24 }}>
          {trendStyle && (
            <Chip
              size="small"
              icon={<trendStyle.Icon sx={{ fontSize: "14px !important" }} />}
              label={`${trend.percent}%`}
              sx={{
                height: 22,
                fontWeight: 700,
                fontSize: "0.72rem",
                color: trendStyle.color,
                bgcolor: trendStyle.bg,
                "& .MuiChip-icon": { color: trendStyle.color },
              }}
            />
          )}

          {subtitle && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {subtitle}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default KpiCard;