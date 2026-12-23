// Sales/components/SalesHeader.js
import React from "react";
import { Button, useTheme, useMediaQuery } from "@mui/material";
import { Add, Receipt } from "@mui/icons-material";
import HeaderCard from "../../components/HeaderCard";

const SalesHeader = ({ navigate }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <HeaderCard
      icon={<Receipt fontSize="large" />}
      title="Gestion des ventes"
      subtitle="Gérez vos ventes et factures efficacement"
      actionButton={
        !isMobile && (
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<Add />}
            onClick={() => navigate("/sales/new")}
            sx={{
              borderRadius: 2,
            }}
          >
            Nouvelle vente
          </Button>
        )
      }
    />
  );
};

export default SalesHeader;