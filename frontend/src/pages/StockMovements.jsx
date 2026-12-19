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
  Typography,
} from "@mui/material";
import {
  Add as AddIcon,
  SwapHoriz as TransferIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import HeaderCard from "../components/HeaderCard";
import CustomSnackbar from "../components/CustomSnackbar";
import PaginationComponent from "../components/Pagination";
import { useProducts, useStockMovements, useWarehouses } from "../hooks/useSWR";
import { stockMovements as stockMovementsApi } from "../services/api";

const MOVEMENT_META = {
  in: { label: "Entrée de stock", color: "success" },
  purchase: { label: "Réception fournisseur", color: "success" },
  return: { label: "Retour", color: "info" },
  sale_cancellation: { label: "Annulation vente", color: "info" },
  out: { label: "Sortie de stock", color: "error" },
  sale: { label: "Vente", color: "warning" },
  adjustment: { label: "Ajustement", color: "secondary" },
  transfer: { label: "Transfert", color: "primary" },
};

const initialForm = {
  product: "",
  warehouse: "",
  destination_warehouse: "",
  movement_type: "in",
  quantity: 1,
  reference: "",
  notes: "",
};

const StockMovements = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const { data, isLoading, mutate } = useStockMovements({
    page,
    page_size: pageSize,
    search: search || undefined,
    movement_type: typeFilter || undefined,
    warehouse: warehouseFilter || undefined,
  });
  const { data: productsData } = useProducts({ page_size: 200 });
  const { data: warehousesData } = useWarehouses({ page_size: 100 });

  const movementsList = data?.results || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const productsList = productsData?.results || [];
  const warehousesList = warehousesData?.results || [];

  const showMsg = (message, severity = "success") =>
    setSnackbar({ open: true, message, severity });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        product: form.product,
        movement_type: form.movement_type,
        quantity: Number(form.quantity),
        reference: form.reference,
        notes: form.notes,
      };
      if (form.warehouse) payload.warehouse = form.warehouse;
      if (form.movement_type === "transfer" && form.destination_warehouse) {
        payload.destination_warehouse = form.destination_warehouse;
      }

      await stockMovementsApi.create(payload);
      showMsg("Mouvement de stock enregistré");
      setDialogOpen(false);
      setForm(initialForm);
      mutate();
    } catch (err) {
      const errData = err.response?.data;
      const msg =
        errData?.quantity?.[0] ||
        errData?.destination_warehouse?.[0] ||
        errData?.detail ||
        "Échec de l'enregistrement du mouvement";
      showMsg(msg, "error");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <HeaderCard
        icon={<TransferIcon fontSize="large" />}
        title="Mouvements de stock"
        subtitle="Suivez les entrées, sorties, ajustements et transferts entre entrepôts"
        actionButton={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Nouveau mouvement
          </Button>
        }
      />

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          size="small"
          sx={{ flex: 1, minWidth: 220 }}
          placeholder="Rechercher par produit, SKU, référence ou notes..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Type de mouvement</InputLabel>
          <Select
            label="Type de mouvement"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <MenuItem value="">Tous les types</MenuItem>
            {Object.entries(MOVEMENT_META).map(([val, meta]) => (
              <MenuItem key={val} value={val}>
                {meta.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Entrepôt</InputLabel>
          <Select
            label="Entrepôt"
            value={warehouseFilter}
            onChange={(e) => {
              setWarehouseFilter(e.target.value);
              setPage(1);
            }}
          >
            <MenuItem value="">Tous les entrepôts</MenuItem>
            {warehousesList.map((wh) => (
              <MenuItem key={wh.id} value={wh.id}>
                {wh.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Produit</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="right">Quantité</TableCell>
              <TableCell>Entrepôt</TableCell>
              <TableCell>Référence</TableCell>
              <TableCell>Utilisateur</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Chargement des mouvements...
                </TableCell>
              </TableRow>
            ) : movementsList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" py={3}>
                    Aucun mouvement de stock trouvé.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              movementsList.map((m) => {
                const meta = MOVEMENT_META[m.movement_type] || { label: m.movement_type, color: "default" };
                return (
                  <TableRow key={m.id} hover>
                    <TableCell>{new Date(m.created_at).toLocaleString("fr-FR")}</TableCell>
                    <TableCell>
                      <Typography fontWeight={500}>{m.product_name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {m.product_sku}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={meta.label} color={meta.color} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="bold">{m.quantity}</Typography>
                    </TableCell>
                    <TableCell>
                      {m.movement_type === "transfer"
                        ? `${m.warehouse_name || "-"} → ${m.destination_warehouse_name || "-"}`
                        : m.warehouse_name || "Global"}
                    </TableCell>
                    <TableCell>{m.reference || "-"}</TableCell>
                    <TableCell>{m.user_name || "-"}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {totalCount > 0 && (
        <Box mt={2}>
          <PaginationComponent
            currentPage={page}
            totalPages={totalPages}
            totalCount={totalCount}
            itemsPerPage={pageSize}
            onPageChange={setPage}
            onItemsPerPageChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            showItemsPerPage
            showInfo
          />
        </Box>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Enregistrer un mouvement de stock</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <FormControl fullWidth required margin="dense">
              <InputLabel>Type de mouvement</InputLabel>
              <Select
                label="Type de mouvement"
                value={form.movement_type}
                onChange={(e) => setForm({ ...form, movement_type: e.target.value })}
              >
                <MenuItem value="in">Entrée de stock</MenuItem>
                <MenuItem value="out">Sortie de stock</MenuItem>
                <MenuItem value="transfer">Transfert entre entrepôts</MenuItem>
                <MenuItem value="adjustment">Ajustement (+/-)</MenuItem>
                <MenuItem value="return">Retour</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel>Produit</InputLabel>
              <Select
                label="Produit"
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
              >
                {productsList.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — Stock : {p.stock_quantity}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required={form.movement_type === "transfer"}>
              <InputLabel>
                {form.movement_type === "transfer" ? "Entrepôt source" : "Entrepôt (optionnel)"}
              </InputLabel>
              <Select
                label={form.movement_type === "transfer" ? "Entrepôt source" : "Entrepôt (optionnel)"}
                value={form.warehouse}
                onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
              >
                {form.movement_type !== "transfer" && <MenuItem value="">Global / Non assigné</MenuItem>}
                {warehousesList.map((wh) => (
                  <MenuItem key={wh.id} value={wh.id}>
                    {wh.name} ({wh.code})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {form.movement_type === "transfer" && (
              <FormControl fullWidth required>
                <InputLabel>Entrepôt de destination</InputLabel>
                <Select
                  label="Entrepôt de destination"
                  value={form.destination_warehouse}
                  onChange={(e) => setForm({ ...form, destination_warehouse: e.target.value })}
                >
                  {warehousesList
                    .filter((wh) => wh.id !== form.warehouse)
                    .map((wh) => (
                      <MenuItem key={wh.id} value={wh.id}>
                        {wh.name} ({wh.code})
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            )}

            <TextField
              label={form.movement_type === "adjustment" ? "Variation de quantité (+/-)" : "Quantité"}
              type="number"
              required
              fullWidth
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
            <TextField
              label="Référence (N° commande, BL, etc.)"
              fullWidth
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
            />
            <TextField
              label="Notes"
              multiline
              rows={2}
              fullWidth
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button type="submit" variant="contained">
              Enregistrer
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

export default StockMovements;
