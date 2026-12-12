import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  InputAdornment,
} from "@mui/material";
import {
  Add as AddIcon,
  Warehouse as WarehouseIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import HeaderCard from "../components/HeaderCard";
import CustomSnackbar from "../components/CustomSnackbar";
import EmptyState from "../components/EmptyState";
import { useWarehouses } from "../hooks/useSWR";
import { warehouses as warehousesApi } from "../services/api";

const initialForm = {
  name: "",
  code: "",
  address: "",
  city: "",
  country: "France",
  capacity: 0,
  is_default: false,
};

const Warehouses = () => {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [stocksModal, setStocksModal] = useState({ open: false, warehouse: null, items: [], loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const { data, isLoading, mutate } = useWarehouses({ search, page_size: 50 });
  const warehouseList = data?.results || (Array.isArray(data) ? data : []);

  const showMsg = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleOpenCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleOpenEdit = (wh) => {
    setEditing(wh);
    setForm({
      name: wh.name || "",
      code: wh.code || "",
      address: wh.address || "",
      city: wh.city || "",
      country: wh.country || "France",
      capacity: wh.capacity || 0,
      is_default: Boolean(wh.is_default),
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, capacity: Number(form.capacity) || 0 };
      if (!payload.code) delete payload.code;
      if (editing) {
        await warehousesApi.update(editing.id, payload);
        showMsg("Entrepôt mis à jour avec succès");
      } else {
        await warehousesApi.create(payload);
        showMsg("Entrepôt créé avec succès");
      }
      setDialogOpen(false);
      mutate();
    } catch (err) {
      showMsg(err.response?.data?.name?.[0] || err.response?.data?.detail || "Échec de l'enregistrement de l'entrepôt", "error");
    }
  };

  const handleDelete = async (wh) => {
    if (!window.confirm(`Supprimer l'entrepôt « ${wh.name} » ?`)) return;
    try {
      await warehousesApi.delete(wh.id);
      showMsg("Entrepôt supprimé");
      mutate();
    } catch {
      showMsg("Échec de la suppression de l'entrepôt", "error");
    }
  };

  const handleViewStocks = async (wh) => {
    setStocksModal({ open: true, warehouse: wh, items: [], loading: true });
    try {
      const res = await warehousesApi.getStocks(wh.id);
      setStocksModal({ open: true, warehouse: wh, items: res.data || [], loading: false });
    } catch {
      setStocksModal({ open: true, warehouse: wh, items: [], loading: false });
      showMsg("Impossible de charger le stock de l'entrepôt", "error");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <HeaderCard
        icon={<WarehouseIcon fontSize="large" />}
        title="Gestion des entrepôts"
        subtitle="Gérez vos sites de stockage EcoStock et les niveaux de stock par entrepôt"
        actionButton={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Ajouter un entrepôt
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Rechercher par nom, code ou ville..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {isLoading ? (
        <Typography color="text.secondary">Chargement des entrepôts...</Typography>
      ) : warehouseList.length === 0 ? (
        <EmptyState
          title="Aucun entrepôt"
          description="Créez votre premier entrepôt pour suivre les stocks par site."
        />
      ) : (
        <Grid container spacing={3}>
          {warehouseList.map((wh) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={wh.id}>
              <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {wh.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Code : {wh.code} {wh.city ? `• ${wh.city}, ${wh.country}` : ""}
                      </Typography>
                    </Box>
                    {wh.is_default && <Chip label="Par défaut" size="small" color="primary" />}
                  </Box>

                  {wh.address && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {wh.address}
                    </Typography>
                  )}

                  <Box display="flex" flexWrap="wrap" gap={1} mt={1.5}>
                    <Chip label={`${wh.total_products || 0} produits`} size="small" variant="outlined" />
                    <Chip label={`${wh.total_units || 0} unités`} size="small" color="info" variant="outlined" />
                    <Chip label={`Valeur : ${wh.stock_value || "0.00"}`} size="small" color="success" variant="outlined" />
                    {wh.low_stock_count > 0 && (
                      <Chip
                        icon={<WarningIcon />}
                        label={`${wh.low_stock_count} stock faible`}
                        size="small"
                        color="warning"
                      />
                    )}
                  </Box>
                </CardContent>

                <Box sx={{ px: 2, pb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Button size="small" startIcon={<ViewIcon />} onClick={() => handleViewStocks(wh)}>
                    Voir le stock
                  </Button>
                  <Box>
                    <Tooltip title="Modifier">
                      <IconButton size="small" onClick={() => handleOpenEdit(wh)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => handleDelete(wh)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create/Edit Warehouse Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editing ? "Modifier l'entrepôt" : "Ajouter un entrepôt"}</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Nom de l'entrepôt"
              required
              fullWidth
              margin="dense"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Box display="flex" gap={2}>
              <TextField
                label="Code (auto si vide)"
                fullWidth
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
              <TextField
                label="Capacité (unités)"
                type="number"
                fullWidth
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </Box>
            <Box display="flex" gap={2}>
              <TextField
                label="Ville"
                fullWidth
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <TextField
                label="Pays"
                fullWidth
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </Box>
            <TextField
              label="Adresse"
              multiline
              rows={2}
              fullWidth
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.is_default}
                  onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                />
              }
              label="Définir comme entrepôt par défaut"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button type="submit" variant="contained">
              {editing ? "Enregistrer" : "Créer"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Warehouse Stock Details Modal */}
      <Dialog
        open={stocksModal.open}
        onClose={() => setStocksModal({ ...stocksModal, open: false })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Stock dans {stocksModal.warehouse?.name} ({stocksModal.warehouse?.code})
        </DialogTitle>
        <DialogContent>
          {stocksModal.loading ? (
            <Typography>Chargement du stock...</Typography>
          ) : stocksModal.items.length === 0 ? (
            <Typography color="text.secondary">
              Aucun stock enregistré dans cet entrepôt. Saisissez un mouvement de stock ou réceptionnez une commande fournisseur.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Produit</TableCell>
                    <TableCell>SKU</TableCell>
                    <TableCell align="right">Quantité</TableCell>
                    <TableCell align="right">Seuil min</TableCell>
                    <TableCell>Statut</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stocksModal.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.product_name}</TableCell>
                      <TableCell>{item.product_sku}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">{item.min_stock_level}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={item.is_low_stock ? "Stock faible" : "OK"}
                          color={item.is_low_stock ? "warning" : "success"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStocksModal({ ...stocksModal, open: false })}>Fermer</Button>
        </DialogActions>
      </Dialog>

      <CustomSnackbar
        open={snackbar.open}
        severity={snackbar.severity}
        message={snackbar.message}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      />
    </Box>
  );
};

export default Warehouses;
