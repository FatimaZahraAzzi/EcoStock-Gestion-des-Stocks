import React, { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  LocalShipping as SupplierIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import HeaderCard from "../components/HeaderCard";
import CustomSnackbar from "../components/CustomSnackbar";
import { useSuppliers } from "../hooks/useSWR";
import { suppliers as suppliersApi } from "../services/api";

const initialForm = {
  name: "",
  code: "",
  contact_person: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  country: "France",
  payment_terms: "Net 30",
  lead_time_days: 7,
  rating: 5,
  notes: "",
};

const Suppliers = () => {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const { data, isLoading, mutate } = useSuppliers({ search, page_size: 50 });
  const supplierList = data?.results || [];

  const showMsg = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleOpenCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleOpenEdit = (sup) => {
    setEditing(sup);
    setForm({
      name: sup.name || "",
      code: sup.code || "",
      contact_person: sup.contact_person || "",
      email: sup.email || "",
      phone: sup.phone || "",
      address: sup.address || "",
      city: sup.city || "",
      country: sup.country || "France",
      payment_terms: sup.payment_terms || "Net 30",
      lead_time_days: sup.lead_time_days ?? 7,
      rating: sup.rating ?? 5,
      notes: sup.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        lead_time_days: Number(form.lead_time_days) || 0,
        rating: Number(form.rating) || 5,
      };
      if (!payload.code) delete payload.code;
      if (editing) {
        await suppliersApi.update(editing.id, payload);
        showMsg("Fournisseur mis à jour");
      } else {
        await suppliersApi.create(payload);
        showMsg("Fournisseur créé");
      }
      setDialogOpen(false);
      mutate();
    } catch (err) {
      showMsg(err.response?.data?.detail || "Échec de l'enregistrement du fournisseur", "error");
    }
  };

  const handleDelete = async (sup) => {
    if (!window.confirm(`Supprimer le fournisseur « ${sup.name} » ?`)) return;
    try {
      await suppliersApi.delete(sup.id);
      showMsg("Fournisseur supprimé");
      mutate();
    } catch {
      showMsg("Échec de la suppression du fournisseur", "error");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <HeaderCard
        icon={<SupplierIcon fontSize="large" />}
        title="Gestion des fournisseurs"
        subtitle="Gérez vos partenaires d'approvisionnement, délais de livraison et contacts"
        actionButton={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Ajouter un fournisseur
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Rechercher par nom, code, contact, e-mail ou ville..."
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

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Code</TableCell>
              <TableCell>Fournisseur</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Ville</TableCell>
              <TableCell align="right">Délai livr.</TableCell>
              <TableCell align="right">Commandes (En cours)</TableCell>
              <TableCell align="right">Total dépensé</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Chargement des fournisseurs...
                </TableCell>
              </TableRow>
            ) : supplierList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography color="text.secondary" py={3}>
                    Aucun fournisseur trouvé. Cliquez sur « Ajouter un fournisseur » pour en créer un.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              supplierList.map((sup) => (
                <TableRow key={sup.id} hover>
                  <TableCell>
                    <Chip label={sup.code} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight="bold">{sup.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {sup.payment_terms}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{sup.contact_person || "-"}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {sup.phone} {sup.email ? `• ${sup.email}` : ""}
                    </Typography>
                  </TableCell>
                  <TableCell>{sup.city || "-"}</TableCell>
                  <TableCell align="right">{sup.lead_time_days} j</TableCell>
                  <TableCell align="right">
                    {sup.total_orders} ({sup.open_orders_count})
                  </TableCell>
                  <TableCell align="right">{sup.total_spent}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier">
                      <IconButton size="small" onClick={() => handleOpenEdit(sup)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => handleDelete(sup)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSave}>
          <DialogTitle>{editing ? "Modifier le fournisseur" : "Ajouter un fournisseur"}</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Nom du fournisseur"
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
                label="Personne de contact"
                fullWidth
                value={form.contact_person}
                onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
              />
            </Box>
            <Box display="flex" gap={2}>
              <TextField
                label="Téléphone"
                required
                fullWidth
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <TextField
                label="E-mail"
                type="email"
                fullWidth
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                label="Délai de livraison (jours)"
                type="number"
                fullWidth
                value={form.lead_time_days}
                onChange={(e) => setForm({ ...form, lead_time_days: e.target.value })}
              />
            </Box>
            <TextField
              label="Conditions de paiement"
              fullWidth
              value={form.payment_terms}
              onChange={(e) => setForm({ ...form, payment_terms: e.target.value })}
            />
            <TextField
              label="Adresse"
              multiline
              rows={2}
              fullWidth
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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

      <CustomSnackbar
        open={snackbar.open}
        severity={snackbar.severity}
        message={snackbar.message}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      />
    </Box>
  );
};

export default Suppliers;
