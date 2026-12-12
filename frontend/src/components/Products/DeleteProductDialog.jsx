import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";

const DeleteProductDialog = ({
  open,
  selectedProduct,
  onCancel,
  onConfirm,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      PaperProps={{
        sx: { borderRadius: 3 },
      }}
    >
      <DialogTitle>Supprimer le produit</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Voulez-vous vraiment supprimer « {selectedProduct?.name} » ? Cette action est irréversible.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onCancel} sx={{ borderRadius: 2 }}>
          Annuler
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color="error"
          sx={{ borderRadius: 2 }}
        >
          Supprimer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteProductDialog;