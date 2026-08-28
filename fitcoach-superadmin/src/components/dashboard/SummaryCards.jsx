import { useEffect, useState } from "react";

import Grid from "@mui/material/Grid";
import { Alert } from "@mui/material";

import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PaymentsIcon from "@mui/icons-material/Payments";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import MonitorWeightIcon from "@mui/icons-material/MonitorWeight";

import KpiCard from "./KpiCard";
import dashboardService from "../../services/dashboardService";
import { formatCurrency } from "../../utils/helper";

const SummaryCards = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchSummary = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await dashboardService.getSummary();
        if (isMounted) setSummary(res?.data || null);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Failed to load dashboard summary"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSummary();

    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const cards = [
    {
      title: "Total Members",
      numericValue: summary?.members?.total ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: `${summary?.members?.active ?? 0} active`,
      icon: <PeopleAltIcon />,
      gradient: ["#2563EB", "#3B82F6"],
    },
    {
      title: "Active Members",
      numericValue: summary?.members?.active ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: `${summary?.members?.expired ?? 0} expired`,
      icon: <CheckCircleIcon />,
      gradient: ["#16A34A", "#22C55E"],
    },
    {
      title: "Today's Collection",
      numericValue: summary?.payments?.todayCollection ?? 0,
      formattingFn: (val) => formatCurrency(val),
      subtitle: `${summary?.payments?.totalTransactions ?? 0} transactions`,
      icon: <PaymentsIcon />,
      gradient: ["#0EA5E9", "#38BDF8"],
    },
    {
      title: "Monthly Revenue",
      numericValue: summary?.payments?.monthlyRevenue ?? 0,
      formattingFn: (val) => formatCurrency(val),
      subtitle: `${formatCurrency(summary?.payments?.pendingAmount)} pending`,
      icon: <TrendingUpIcon />,
      gradient: ["#F59E0B", "#FBBF24"],
    },
    {
      title: "Today's Attendance",
      numericValue: summary?.attendance?.today ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: "check-ins today",
      icon: <EventAvailableIcon />,
      gradient: ["#7C3AED", "#A78BFA"],
    },
    {
      title: "Today's Workouts",
      numericValue: summary?.workouts?.today ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: "sessions assigned",
      icon: <FitnessCenterIcon />,
      gradient: ["#E11D48", "#FB7185"],
    },
    {
      title: "Today's Diets",
      numericValue: summary?.diets?.today ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: "plans assigned",
      icon: <RestaurantIcon />,
      gradient: ["#0D9488", "#2DD4BF"],
    },
    {
      title: "Progress Logs",
      numericValue: summary?.progress?.thisMonth ?? 0,
      formattingFn: (val) => Math.round(val).toLocaleString("en-IN"),
      subtitle: "this month",
      icon: <MonitorWeightIcon />,
      gradient: ["#4F46E5", "#818CF8"],
    },
  ];

  return (
    <Grid container spacing={3}>
      {cards.map((card) => (
        <Grid key={card.title} size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard {...card} loading={loading} />
        </Grid>
      ))}
    </Grid>
  );
};

export default SummaryCards;