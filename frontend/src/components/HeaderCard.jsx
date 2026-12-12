import React from "react";
import { Paper, Box, Typography, useTheme, alpha } from "@mui/material";
import { useLocation } from "react-router-dom";
import { getPageImage } from "../utils/images";
import { BRAND } from "../themes";

/**
 * Bandeau d'en-tête de page, style "industriel" : photo en fond,
 * voile bleu nuit, titre en majuscules et liseré orange.
 * Props inchangées (icon, title, subtitle, body1, actionButton) + `image` optionnelle.
 */
const HeaderCard = ({ icon, title, subtitle, body1, actionButton, image }) => {
  const theme = useTheme();
  const location = useLocation();
  const bg = image || getPageImage(location.pathname);

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        mb: 3,
        borderRadius: 3,
        color: "#fff",
        border: "none",
        backgroundColor: BRAND.navy,
        backgroundImage: `linear-gradient(100deg, ${alpha(BRAND.navyDeep, 0.96)} 0%, ${alpha(BRAND.navy, 0.88)} 45%, ${alpha(BRAND.navy, 0.35)} 100%), url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center 40%",
        animation: "eco-fade-up .45s ease both",
        "&::after": {
          content: '""',
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: 4,
          background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.main} 30%, transparent 30%)`,
        },
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={2}
        sx={{ px: { xs: 2.5, md: 4 }, py: { xs: 3, md: 4 }, position: "relative", zIndex: 1 }}
      >
        <Box display="flex" alignItems="center" gap={2.5}>
          <Box
            sx={{
              width: 58,
              height: 58,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: theme.palette.primary.main,
              color: "#fff",
              boxShadow: `0 10px 24px ${alpha(theme.palette.primary.main, 0.45)}`,
              flexShrink: 0,
              "& svg": { fontSize: 30 },
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                color: "#fff",
                textTransform: "uppercase",
                letterSpacing: "0.03em",
                fontSize: { xs: "1.3rem", md: "1.75rem" },
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="subtitle1" sx={{ color: alpha("#fff", 0.82), fontWeight: 500 }}>
                {subtitle}
              </Typography>
            )}
            {body1 && (
              <Typography variant="body1" sx={{ color: alpha("#fff", 0.72) }}>
                {body1}
              </Typography>
            )}
          </Box>
        </Box>

        {actionButton && (
          <Box
            sx={{
              // les boutons "outlined" restent lisibles sur fond sombre
              "& .MuiButton-outlined": {
                color: "#fff",
                borderColor: alpha("#fff", 0.6),
                "&:hover": { borderColor: "#fff", backgroundColor: alpha("#fff", 0.08) },
              },
              "& .MuiButton-text, & .MuiIconButton-root": { color: "#fff" },
            }}
          >
            {actionButton}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default HeaderCard;
