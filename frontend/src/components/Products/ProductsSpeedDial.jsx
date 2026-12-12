import React from "react";
import {
  SpeedDial,
  SpeedDialIcon,
  SpeedDialAction,
} from "@mui/material";
import {
  Add,
  Refresh,
  Analytics,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const ProductsSpeedDial = ({ onRefresh }) => {
  const navigate = useNavigate();

  const speedDialActions = [
    {
      icon: <Add />,
      name: "Ajouter un produit",
      onClick: () => navigate("/products/new"),
    },
    {
      icon: <Refresh />,
      name: "Actualiser",
      onClick: onRefresh,
    },
    {
      icon: <Analytics />,
      name: "Analytique",
      onClick: () => navigate("/reports"),
    },
  ];

  return (
    <SpeedDial
      ariaLabel="Actions produit"
      sx={{
        position: "fixed",
        bottom: 32,
        right: 32,
        "& .MuiFab-primary": {
          background: "linear-gradient(135deg, #f26b1d 0%, #d2560c 100%)",
          "&:hover": {
            background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
          },
        },
      }}
      icon={<SpeedDialIcon />}
    >
      {speedDialActions.map((action) => (
        <SpeedDialAction
          key={action.name}
          icon={action.icon}
          tooltipTitle={action.name}
          onClick={action.onClick}
          sx={{
            "& .MuiFab-primary": {
              bgcolor: "white",
              color: "primary.main",
              "&:hover": {
                bgcolor: "primary.50",
              },
            },
          }}
        />
      ))}
    </SpeedDial>
  );
};

export default ProductsSpeedDial;