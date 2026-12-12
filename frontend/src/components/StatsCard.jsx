import React from "react";
import { Box, Card, CardContent, Typography, Avatar, useTheme, alpha } from "@mui/material";

const StatsCard = ({ title, value, icon, color = "primary" }) => {
  const theme = useTheme();
  const main = theme.palette[color].main;
  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: "40%",
          height: 4,
          bgcolor: main,
        },
        "&:hover": { transform: "translateY(-3px)" },
      }}
    >
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontSize: "0.72rem",
                fontFamily: theme.typography.h6.fontFamily,
                mb: 0.75,
              }}
            >
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, whiteSpace: "nowrap" }}>
              {value}
            </Typography>
          </Box>
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: main,
              color: "#fff",
              width: 52,
              height: 52,
              borderRadius: 2,
              boxShadow: `0 8px 18px ${alpha(main, 0.35)}`,
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
