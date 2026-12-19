import React, { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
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
  ShoppingCart as POIcon,
  CheckCircle as ReceiveIcon,
  Send as SendIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import HeaderCard from "../components/HeaderCard";
import CustomSnackbar from "../components/CustomSnackbar";
import { useProducts, usePurchaseOrders, useSuppliers, useWarehouses } from "../hooks/useSWR";
import { purchaseOrders as poApi } from "../services/api";

const STATUS_META = {
  draft: { label: "Brouillon", color: "default" },
  ordered: { label: "Commandée", color: "info" },
  partially_received: { label: "Partiellement reçue", color: "warning" },
  received: { label: "Reçue", color: "success" },
  cancelled: { label: "Annulée", color: "error" },
};

const PurchaseOrders = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const [form, setForm] = useState({
    supplier: "",
    warehouse: "",
    expected_delivery_date: "",
    notes: "",
    items: [{ product: "", quantity_ordered: 1, unit_cost: "0.00" }],
  });

  const { data, isLoading, mutate } = usePurchaseOrders({
    search: search || undefined,
    status: statusFilter || undefined,
    page_size: 50,
  });
  const { data: suppliersData } = useSuppliers({ page_size: 100 });
  const { data: warehousesData } = useWarehouses({ page_size: 100 });
  const { data: productsData } = useProducts({ page_size: 200 });

  const orders = data?.results || [];
  const suppliersList = suppliersData?.results || [];
  const warehousesList = warehousesData?.results || [];
  const productsList = productsData?.results || [];

  const showMsg = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleProductChange = (idx, productId) => {
    const prod = productsList.find((p) => p.id === productId);
    const updated = [...form.items];
    updated[idx] = {
      ...updated[idx],
      product: productId,
      unit_cost: prod ? String(prod.cost_price) : updated[idx].unit_cost,
    };
    setForm({ ...form, items: updated });
  };

  const handleItemField = (idx, field, value) => {
    const updated = [...form.items];
    updated[idx] = { ...updated[idx], [field]: value };
    setForm({ ...form, items: updated });
  };

  const addLineItem = () =>
    setForm({
      ...form,
      items: [...form.items, { product: "", quantity_ordered: 1, unit_cost: "0.00" }],
    });

  const removeLineItem = (idx) => {
    if (form.items.length === 1) return;
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const estimatedTotal = form.items.reduce(
    (sum, item) => sum + (Number(item.quantity_ordered) || 0) * (Number(item.unit_cost) || 0),
    0
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        supplier: form.supplier,
        warehouse: form.warehouse || null,
        expected_delivery_date: form.expected_delivery_date || null,
        notes: form.notes,
        items: form.items.map((it) => ({
          product: it.product,
          quantity_ordered: Number(it.quantity_ordered),
          unit_cost: Number(it.unit_cost),
        })),
      };
      await poApi.create(payload);
      showMsg("Commande fournisseur créée");
      setCreateOpen(false);
      setForm({
        supplier: "",
        warehouse: "",
        expected_delivery_date: "",
        notes: "",
        items: [{ product: "", quantity_ordered: 1, unit_cost: "0.00" }],
      });
      mutate();
    } catch (err) {
      showMsg(err.response?.data?.detail || "Échec de la création de la commande", "error");
    }
  };

  const handleAction = async (po, action) => {
    try {
      if (action === "order") {
        await poApi.markOrdered(po.id);
        showMsg(`Commande ${po.order_number} marquée comme commandée`);
      } else if (action === "receive") {
        await poApi.receive(po.id);
        showMsg(`Stock réceptionné pour ${po.order_number}`);
      } else if (action === "cancel") {
        await poApi.cancel(po.id);
        showMsg(`Commande ${po.order_number} annulée`);
      }
      mutate();
    } catch (err) {
      showMsg(err.response?.data?.error || "Échec de l'action", "error");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <HeaderCard
        icon={<POIcon fontSize="large" />}
        title="Commandes fournisseurs"
        subtitle="Créez des commandes de réapprovisionnement et réceptionnez le stock en entrepôt"
        actionButton={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
            Nouvelle commande
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          size="small"
          sx={{ flex: 1, minWidth: 220 }}
          placeholder="Rechercher par numéro de commande ou fournisseur..."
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
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Statut</InputLabel>
          <Select
            label="Statut"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">Tous les statuts</MenuItem>
            {Object.entries(STATUS_META).map(([val, meta]) => (
              <MenuItem key={val} value={val}>
                {meta.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>N° Commande</TableCell>
              <TableCell>Fournisseur</TableCell>
              <TableCell>Entrepôt</TableCell>
              <TableCell>Date commande</TableCell>
              <TableCell>Livraison prévue</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Chargement des commandes...
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography color="text.secondary" py={3}>
                    Aucune commande fournisseur pour le moment.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((po) => {
                const meta = STATUS_META[po.status] || { label: po.status, color: "default" };
                return (
                  <TableRow key={po.id} hover>
                    <TableCell>
                      <Typography fontWeight="bold">{po.order_number}</Typography>
                    </TableCell>
                    <TableCell>{po.supplier_name}</TableCell>
                    <TableCell>{po.warehouse_name || "Global"}</TableCell>
                    <TableCell>{po.order_date}</TableCell>
                    <TableCell>{po.expected_delivery_date || "-"}</TableCell>
                    <TableCell>
                      <Chip size="small" label={meta.label} color={meta.color} />
                    </TableCell>
                    <TableCell align="right">{po.total_amount}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Voir les détails">
                        <IconButton size="small" onClick={() => setDetailOrder(po)}>
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {po.status === "draft" && (
                        <Tooltip title="Marquer comme commandée">
                          <IconButton size="small" color="info" onClick={() => handleAction(po, "order")}>
                            <SendIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {["draft", "ordered", "partially_received"].includes(po.status) && (
                        <Tooltip title="Réceptionner le stock">
                          <IconButton size="small" color="success" onClick={() => handleAction(po, "receive")}>
                            <ReceiveIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {["draft", "ordered"].includes(po.status) && (
                        <Tooltip title="Annuler la commande">
                          <IconButton size="small" color="error" onClick={() => handleAction(po, "cancel")}>
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create PO Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleCreate}>
          <DialogTitle>Nouvelle commande fournisseur</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <Box display="flex" gap={2} flexWrap="wrap" mt={0.5}>
              <FormControl required sx={{ flex: 1, minWidth: 200 }}>
                <InputLabel>Fournisseur</InputLabel>
                <Select
                  label="Fournisseur"
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                >
                  {suppliersList.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ flex: 1, minWidth: 200 }}>
                <InputLabel>Entrepôt de destination</InputLabel>
                <Select
                  label="Entrepôt de destination"
                  value={form.warehouse}
                  onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
                >
                  <MenuItem value="">Stock global</MenuItem>
                  {warehousesList.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.name} ({w.code})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Livraison prévue"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={form.expected_delivery_date}
                onChange={(e) => setForm({ ...form, expected_delivery_date: e.target.value })}
              />
            </Box>

            <Typography variant="subtitle1" fontWeight="bold" mt={1}>
              Lignes de commande
            </Typography>
            {form.items.map((item, idx) => (
              <Box key={idx} display="flex" gap={1.5} alignItems="center">
                <FormControl required sx={{ flex: 2 }}>
                  <InputLabel>Produit</InputLabel>
                  <Select
                    label="Produit"
                    value={item.product}
                    onChange={(e) => handleProductChange(idx, e.target.value)}
                  >
                    {productsList.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Qté"
                  type="number"
                  required
                  sx={{ width: 100 }}
                  inputProps={{ min: 1 }}
                  value={item.quantity_ordered}
                  onChange={(e) => handleItemField(idx, "quantity_ordered", e.target.value)}
                />
                <TextField
                  label="Coût unitaire"
                  type="number"
                  required
                  sx={{ width: 130 }}
                  inputProps={{ min: 0, step: "0.01" }}
                  value={item.unit_cost}
                  onChange={(e) => handleItemField(idx, "unit_cost", e.target.value)}
                />
                <IconButton color="error" onClick={() => removeLineItem(idx)} disabled={form.items.length === 1}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Button size="small" startIcon={<AddIcon />} onClick={addLineItem}>
                Ajouter une ligne
              </Button>
              <Typography variant="h6" fontWeight="bold">
                Total estimé : {estimatedTotal.toFixed(2)}
              </Typography>
            </Box>

            <TextField
              label="Notes"
              multiline
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateOpen(false)}>Annuler</Button>
            <Button type="submit" variant="contained">
              Créer la commande
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={Boolean(detailOrder)} onClose={() => setDetailOrder(null)} maxWidth="md" fullWidth>
        <DialogTitle>
          Commande {detailOrder?.order_number} — {detailOrder?.supplier_name}
        </DialogTitle>
        <DialogContent>
          {detailOrder && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Produit</TableCell>
                  <TableCell>SKU</TableCell>
                  <TableCell align="right">Commandé</TableCell>
                  <TableCell align="right">Reçu</TableCell>
                  <TableCell align="right">Coût unitaire</TableCell>
                  <TableCell align="right">Total ligne</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {detailOrder.items?.map((it) => (
                  <TableRow key={it.id}>
                    <TableCell>{it.product_name}</TableCell>
                    <TableCell>{it.product_sku}</TableCell>
                    <TableCell align="right">{it.quantity_ordered}</TableCell>
                    <TableCell align="right">{it.quantity_received}</TableCell>
                    <TableCell align="right">{it.unit_cost}</TableCell>
                    <TableCell align="right">{it.line_total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOrder(null)}>Fermer</Button>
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

export default PurchaseOrders;
