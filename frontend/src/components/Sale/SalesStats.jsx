// Sales/components/SalesStats.js
import React from "react";
import { Grid } from "@mui/material";
import {
  TrendingUp,
  Analytics,
  Payment,
  ReceiptLong,
} from "@mui/icons-material";
import StatsCard from "../../components/StatsCard";

const SalesStats = ({ summary }) => {  
  const statsData = [
    {
      title: "Total des ventes",
      value: summary?.total_sales_count || 0,
      icon: <TrendingUp />,
      color: "primary",
    },
    {
      title: "Chiffre d'affaires brut",
      value: `${
        summary?.revenue_metrics?.gross_revenue?.toLocaleString("fr-FR") || 0
      } DH`,
      icon: <Analytics />,
      color: "success",
    },
    {
      title: "Montant encaissé",
      value: `${
        summary?.payment_metrics?.total_paid?.toLocaleString("fr-FR") || 0
      } DH`,
      icon: <Payment />,
      color: "warning",
    },
    {
      title: "Paiements en attente",
      value: `${
        summary?.payment_metrics?.total_outstanding?.toLocaleString("fr-FR") ||
        0
      } DH`,
      icon: <ReceiptLong />,
      color: "error",
    },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {statsData.map((stat, index) => (
        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
          <StatsCard
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default SalesStats;
