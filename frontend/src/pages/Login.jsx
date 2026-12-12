// frontend/src/pages/Login.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  CircularProgress,
  InputAdornment,
  IconButton,
  Fade,
  useTheme,
  useMediaQuery,
  alpha,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Store,
  Security,
  Speed,
  Analytics,
  Inventory2,
  ArrowForward,
  CheckCircle,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import CustomSnackbar from "../components/CustomSnackbar";
import { BRAND } from "../themes";
import { IMAGES } from "../utils/images";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const orange = theme.palette.primary.main;

  // Get the redirect path from state or default to dashboard
  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    // Trigger fade in animation
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Show snackbar when error appears
    if (error) {
      setSnackbarOpen(true);
    }
  }, [error]);

  const handleInputChange = (field) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!formData.email || !formData.password) {
      return;
    }

    try {
      const result = await login(formData);
      if (result) {
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error("Login failed:", err);
      // Error is handled by the AuthContext and displayed in snackbar
    }
  };

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
    clearError();
  };

  const features = [
    {
      icon: <Speed />,
      title: "Approvisionnement rapide",
      desc: "Gérez vos commandes fournisseurs facilement",
    },
    {
      icon: <Inventory2 />,
      title: "Contrôle des stocks",
      desc: "Suivez vos entrepôts et mouvements en temps réel",
    },
    {
      icon: <Analytics />,
      title: "Rapports & Prévisions",
      desc: "Anticipez les ruptures et analysez la demande",
    },
    {
      icon: <Security />,
      title: "Sécurisé & Fiable",
      desc: "Authentification JWT et traçabilité complète",
    },
  ];

  const trust = ["Sécurité renforcée", "Alertes temps réel", "Export & Prévisions"];

  const brand = (size = "h4") => (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Box
        sx={{
          width: 46,
          height: 46,
          borderRadius: 2,
          bgcolor: orange,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 10px 24px ${alpha(orange, 0.45)}`,
        }}
      >
        <Store sx={{ color: "#fff", fontSize: 26 }} />
      </Box>
      <Typography
        variant={size}
        sx={{ fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.04em", color: "inherit" }}
      >
        Eco<Box component="span" sx={{ color: orange }}>Stock</Box>
      </Typography>
    </Box>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        bgcolor: "background.default",
      }}
    >
      {/* Côté gauche — visuel & proposition de valeur */}
      {!isMobile && (
        <Box
          sx={{
            flex: 1.25,
            position: "relative",
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            p: { md: 5, lg: 7 },
            backgroundImage: `linear-gradient(105deg, ${alpha(BRAND.navyDeep, 0.95)} 0%, ${alpha(BRAND.navy, 0.85)} 50%, ${alpha(BRAND.navy, 0.45)} 100%), url(${IMAGES.port})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            overflow: "hidden",
          }}
        >
          <Fade in={isVisible} timeout={600}>
            <Box>{brand("h5")}</Box>
          </Fade>

          <Fade in={isVisible} timeout={900}>
            <Box sx={{ maxWidth: 620, my: 5 }}>
              <Typography
                variant="overline"
                sx={{ color: orange, display: "block", mb: 1.5 }}
              >
                Plateforme Supply Chain & Gestion des Stocks
              </Typography>
              <Typography
                variant="h1"
                sx={{
                  color: "#fff",
                  textTransform: "uppercase",
                  fontWeight: 900,
                  fontSize: { md: "2.6rem", lg: "3.3rem" },
                  lineHeight: 1.05,
                  mb: 2.5,
                }}
              >
                Optimisez votre chaîne
                <Box component="span" sx={{ display: "block", color: orange }}>
                  d&apos;approvisionnement.
                </Box>
              </Typography>
              <Typography
                sx={{ color: alpha("#fff", 0.82), fontSize: "1.05rem", lineHeight: 1.6, mb: 4 }}
              >
                Solution complète de gestion des stocks et de la Supply Chain : gérez vos produits, entrepôts, fournisseurs, commandes, mouvements et prévisions au même endroit.
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 2,
                }}
              >
                {features.map((feature, index) => (
                  <Fade in={isVisible} timeout={1100 + index * 180} key={feature.title}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.5,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: alpha("#fff", 0.06),
                        border: `1px solid ${alpha("#fff", 0.12)}`,
                        backdropFilter: "blur(6px)",
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 1.5,
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: alpha(orange, 0.18),
                          color: orange,
                        }}
                      >
                        {feature.icon}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, color: "#fff", fontSize: "0.92rem" }}>
                          {feature.title}
                        </Typography>
                        <Typography sx={{ color: alpha("#fff", 0.7), fontSize: "0.8rem" }}>
                          {feature.desc}
                        </Typography>
                      </Box>
                    </Box>
                  </Fade>
                ))}
              </Box>
            </Box>
          </Fade>

          {/* Bandeau de confiance */}
          <Box
            sx={{
              display: "flex",
              gap: 3,
              flexWrap: "wrap",
              pt: 3,
              borderTop: `1px solid ${alpha("#fff", 0.15)}`,
            }}
          >
            {trust.map((t) => (
              <Box key={t} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CheckCircle sx={{ color: orange, fontSize: 18 }} />
                <Typography
                  sx={{
                    color: "#fff",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  {t}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Liseré orange */}
          <Box sx={{ position: "absolute", left: 0, bottom: 0, height: 6, width: "35%", bgcolor: orange }} />
        </Box>
      )}

      {/* Côté droit — formulaire */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 3, sm: 5 },
          position: "relative",
          ...(isMobile && {
            backgroundImage: `linear-gradient(180deg, ${alpha(BRAND.navy, 0.92)} 0%, ${alpha(BRAND.navy, 0.92)} 230px, ${theme.palette.background.default} 230px), url(${IMAGES.port})`,
            backgroundSize: "100% 100%, 100% 230px",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "top",
            alignItems: "flex-start",
          }),
        }}
      >
        <Fade in={isVisible} timeout={1000}>
          <Box sx={{ width: "100%", maxWidth: 430 }}>
            {/* Mobile Logo */}
            {isMobile && (
              <Box sx={{ color: "#fff", mb: 4, mt: 2, display: "flex", justifyContent: "center" }}>
                {brand("h4")}
              </Box>
            )}

            <Box
              sx={{
                bgcolor: "background.paper",
                borderRadius: 3,
                p: { xs: 3, sm: 4.5 },
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: "0 24px 60px rgba(11,27,51,.12)",
                borderTop: `5px solid ${orange}`,
              }}
            >
              <Box sx={{ mb: 3.5 }}>
                <Typography variant="overline" sx={{ color: orange }}>
                  Espace sécurisé
                </Typography>
                <Typography
                  variant="h3"
                  sx={{ textTransform: "uppercase", fontWeight: 900, mb: 1 }}
                >
                  Bienvenue
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {isMobile
                    ? "Connectez-vous à votre compte"
                    : "Connectez-vous pour accéder à votre espace EcoStock"}
                </Typography>
              </Box>

              {/* Login Form */}
              <form onSubmit={handleSubmit} noValidate>
                <TextField
                  label="Adresse e-mail"
                  type="email"
                  fullWidth
                  margin="normal"
                  value={formData.email}
                  onChange={handleInputChange("email")}
                  disabled={isLoading}
                  required
                  autoComplete="email"
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="Mot de passe"
                  type={showPassword ? "text" : "password"}
                  fullWidth
                  margin="normal"
                  value={formData.password}
                  onChange={handleInputChange("password")}
                  disabled={isLoading}
                  required
                  autoComplete="current-password"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleTogglePassword}
                          edge="end"
                          disabled={isLoading}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  endIcon={!isLoading && <ArrowForward />}
                  disabled={isLoading || !formData.email || !formData.password}
                  sx={{
                    mt: 3,
                    mb: 1,
                    height: 52,
                    fontSize: "0.9rem",
                    "&:disabled": {
                      opacity: 0.6,
                    },
                  }}
                >
                  {isLoading ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CircularProgress size={20} color="inherit" />
                      Connexion...
                    </Box>
                  ) : (
                    "Se connecter à EcoStock"
                  )}
                </Button>
              </form>
            </Box>

            {/* Footer */}
            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                © 2026 EcoStock. Tous droits réservés.
              </Typography>
            </Box>
          </Box>
        </Fade>
      </Box>

      {/* Custom Snackbar for Error Messages */}
      <CustomSnackbar
        open={snackbarOpen}
        severity="error"
        message={error || ""}
        onClose={handleSnackbarClose}
        autoHideDuration={4000}
      />
    </Box>
  );
};

export default Login;
