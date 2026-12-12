import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Chip,
  useTheme,
  alpha,
  Tooltip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  AccountCircle,
  Logout,
  Notifications as NotificationsIcon,
  Store as StoreIcon,
  Receipt as ReceiptIcon,
  Warehouse as WarehouseIcon,
  SwapHoriz as SwapHorizIcon,
  LocalShipping as LocalShippingIcon,
  ShoppingCart as ShoppingCartIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";
import { useAuth } from "../../hooks/useAuth";
import { ThemeToggleButton } from "../ThemeToggleButton";
import { useVendors, useNotificationStats } from "../../hooks/useSWR";
import NotificationMenu from "./NotificationMenu";
import CustomSnackbar from "../CustomSnackbar";
import VendorCreateDialog from "../VendorCreateDialog";
import { BRAND } from "../../themes";
import { IMAGES } from "../../utils/images";

const drawerWidth = 280;

// Navigation regroupée par domaine (mêmes pages et mêmes routes qu'avant)
const menuSections = [
  {
    title: "Pilotage",
    items: [
      { text: "Tableau de bord", icon: <DashboardIcon />, path: "/" },
      { text: "Rapports & Prévisions", icon: <TrendingUpIcon />, path: "/reports" },
    ],
  },
  {
    title: "Stocks",
    items: [
      { text: "Produits", icon: <InventoryIcon />, path: "/products" },
      { text: "Entrepôts", icon: <WarehouseIcon />, path: "/warehouses" },
      { text: "Mouvements de stock", icon: <SwapHorizIcon />, path: "/stock-movements" },
    ],
  },
  {
    title: "Approvisionnement",
    items: [
      { text: "Fournisseurs", icon: <LocalShippingIcon />, path: "/suppliers" },
      { text: "Commandes fournisseurs", icon: <ShoppingCartIcon />, path: "/purchase-orders" },
    ],
  },
  {
    title: "Commercial",
    items: [
      { text: "Ventes", icon: <ReceiptIcon />, path: "/sales" },
      { text: "Clients", icon: <PeopleIcon />, path: "/customers" },
    ],
  },
];

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [vendorDialogOpen, setVendorDialogOpen] = useState(false);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const {
    data: vendorData,
    isLoading,
    error: vendorError,
    mutate: vendorRefresh,
  } = useVendors();
  const {
    data: notificationStats,
    mutate: statsMutate,
    error: notificationError,
  } = useNotificationStats();
  const { user, logout } = useAuth();

  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const canManageVendor = user?.role === "owner" || user?.role === "admin";

  useEffect(() => {
    const errors = [];
    if (vendorError?.response?.data?.error)
      errors.push(vendorError?.response?.data?.error);
    if (
      vendorError?.response?.data?.error ===
      "No vendor associated with this user"
    ) {
      setVendorDialogOpen(true);
    }
    if (notificationError?.response?.data?.error)
      errors.push(notificationError?.response?.data?.error);

    if (errors.length > 0) {
      setError(errors.join("\n"));
    } else {
      setError(null);
    }
  }, [vendorError, notificationError]);

  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const orange = theme.palette.primary.main;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    handleMenuClose();
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  const unreadCount = notificationStats?.unread || 0;

  const navButtonSx = (isActive) => ({
    borderRadius: 1.5,
    minHeight: 44,
    px: 1.5,
    color: isActive ? "#fff" : alpha("#fff", 0.72),
    backgroundColor: isActive ? alpha(orange, 0.16) : "transparent",
    position: "relative",
    "&::before": {
      content: '""',
      position: "absolute",
      left: -8,
      top: 8,
      bottom: 8,
      width: 4,
      borderRadius: "0 4px 4px 0",
      backgroundColor: isActive ? orange : "transparent",
      transition: "background-color .2s ease",
    },
    "&:hover": {
      backgroundColor: isActive ? alpha(orange, 0.22) : alpha("#fff", 0.06),
      color: "#fff",
      "& .MuiListItemIcon-root": { color: orange },
    },
    transition: "all 0.2s ease-in-out",
  });

  const drawer = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(180deg, ${BRAND.navy} 0%, ${BRAND.navyDeep} 100%)`,
        color: "#fff",
      }}
    >
      <CustomSnackbar
        open={Boolean(error)}
        severity="error"
        message={error}
        onClose={() => setError(null)}
      />
      <VendorCreateDialog
        open={vendorDialogOpen}
        onClose={() => setVendorDialogOpen(false)}
        canManageVendor={canManageVendor}
        vendorDetails={vendorData}
        mutate={vendorRefresh}
        setSnackbar={setSnackbar}
      />

      {/* En-tête de marque avec photo */}
      <Box
        sx={{
          px: 3,
          pt: 3,
          pb: 2.5,
          position: "relative",
          overflow: "hidden",
          backgroundImage: `linear-gradient(180deg, ${alpha(BRAND.navy, 0.78)} 0%, ${BRAND.navy} 100%), url(${IMAGES.port})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderBottom: `1px solid ${alpha("#fff", 0.08)}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.75,
            position: "relative",
            zIndex: 1,
          }}
        >
          {vendorData?.logo ? (
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                overflow: "hidden",
                backgroundColor: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `2px solid ${orange}`,
                flexShrink: 0,
              }}
            >
              <img
                src={vendorData.logo}
                alt={vendorData.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML = `<svg style="width: 28px; height: 28px; color: white;"><use href="#store-icon" /></svg>`;
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                backgroundColor: orange,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 8px 20px ${alpha(orange, 0.45)}`,
                flexShrink: 0,
              }}
            >
              <StoreIcon sx={{ fontSize: 28, color: "#fff" }} />
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="h5"
              noWrap
              sx={{
                color: "#fff",
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                lineHeight: 1.1,
              }}
            >
              {vendorData?.name || (
                <>
                  Eco<Box component="span" sx={{ color: orange }}>Stock</Box>
                </>
              )}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                mt: 0.5,
                color: alpha("#fff", 0.7),
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                fontWeight: 600,
                fontSize: "0.62rem",
              }}
              noWrap
            >
              {vendorData?.tagline || "Supply Chain & Inventory"}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: "auto", px: 2, py: 1.5 }}>
        {menuSections.map((section) => (
          <Box key={section.title} sx={{ mb: 1 }}>
            <Typography
              sx={{
                px: 1.5,
                pt: 1.5,
                pb: 0.75,
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: alpha("#fff", 0.4),
                fontFamily: theme.typography.h6.fontFamily,
              }}
            >
              {section.title}
            </Typography>
            <List disablePadding>
              {section.items.map((item) => {
                const isActive = isActiveRoute(item.path);
                return (
                  <ListItem key={item.text} disablePadding sx={{ mb: 0.25 }}>
                    <ListItemButton
                      onClick={() => {
                        navigate(item.path);
                        setMobileOpen(false);
                      }}
                      sx={navButtonSx(isActive)}
                    >
                      <ListItemIcon
                        sx={{
                          color: isActive ? orange : alpha("#fff", 0.55),
                          minWidth: 38,
                          transition: "color .2s ease",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{
                          fontWeight: isActive ? 700 : 500,
                          fontSize: "0.9rem",
                          color: "inherit",
                        }}
                      />
                      {item.badge && (
                        <Chip
                          label={item.badge}
                          size="small"
                          color="primary"
                          sx={{ fontSize: "0.7rem", height: 20 }}
                        />
                      )}
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Divider sx={{ borderColor: alpha("#fff", 0.08) }} />
      <Box sx={{ p: 2 }}>
        <ListItemButton
          onClick={() => navigate("/profile")}
          sx={navButtonSx(isActiveRoute("/profile"))}
        >
          <ListItemIcon
            sx={{
              color: isActiveRoute("/profile") ? orange : alpha("#fff", 0.55),
              minWidth: 38,
            }}
          >
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText
            primary="Paramètres"
            primaryTypographyProps={{ fontWeight: 600, fontSize: "0.9rem", color: "inherit" }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          color: theme.palette.text.primary,
          background: alpha(theme.palette.background.paper, 0.86),
          backdropFilter: "blur(12px)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", minHeight: { sm: 70 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ display: { sm: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography
                variant="h6"
                sx={{ textTransform: "uppercase", letterSpacing: "0.03em", fontWeight: 800 }}
              >
                Bonjour,{" "}
                <Box component="span" sx={{ color: "primary.main" }}>
                  {user?.username || "Utilisateur"}
                </Box>{" "}
                !
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: "capitalize" }}
              >
                {new Date().toLocaleDateString("fr-FR", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {/* Quick Actions */}
            <Tooltip title="Changer le thème">
              <ThemeToggleButton />
            </Tooltip>

            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton
                onClick={handleNotificationOpen}
                sx={{ border: `1px solid ${theme.palette.divider}` }}
              >
                <Badge badgeContent={unreadCount} color="error" max={99}>
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* User Menu */}
            <IconButton
              onClick={handleMenuOpen}
              sx={{
                p: 0.5,
                ml: 0.5,
                border: `2px solid ${alpha(orange, 0.5)}`,
                "&:hover": {
                  backgroundColor: alpha(orange, 0.08),
                  borderColor: orange,
                },
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  backgroundColor: BRAND.navy,
                  color: "#fff",
                  fontSize: "1rem",
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() ||
                  user?.email?.charAt(0)?.toUpperCase() ||
                  "U"}
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Notification Menu Component */}
      <NotificationMenu
        anchorEl={notificationAnchor}
        onClose={handleNotificationClose}
        mutateStats={statsMutate}
      />

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: { width: 220, overflow: "hidden" },
        }}
      >
        <Box
          sx={{
            p: 2,
            bgcolor: BRAND.navy,
            color: "#fff",
            borderBottom: `3px solid ${orange}`,
          }}
        >
          <Typography variant="body2" fontWeight="700" noWrap>
            {user?.name || user?.email}
          </Typography>
          <Typography variant="caption" sx={{ color: alpha("#fff", 0.7) }}>
            Gestionnaire EcoStock
          </Typography>
        </Box>
        <MenuItem
          onClick={() => {
            navigate("/profile");
            handleMenuClose();
          }}
          sx={{ mt: 0.5 }}
        >
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          Paramètres du profil
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          Déconnexion
        </MenuItem>
      </Menu>

      {/* Navigation Drawer */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              border: "none",
              boxShadow: theme.shadows[8],
              backgroundColor: BRAND.navy,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              border: "none",
              backgroundColor: BRAND.navy,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: `calc(100vw - ${drawerWidth + 19}px)`,
          minHeight: "100vh",
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Toolbar sx={{ minHeight: { sm: 70 } }} />
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
