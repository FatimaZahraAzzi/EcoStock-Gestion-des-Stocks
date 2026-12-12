import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
} from "@mui/material";
import { vendors } from "../services/api";
import BusinessTab from "./Profile/BusinessTab";

const VendorCreateDialog = ({ 
  open, 
  onClose, 
  vendorDetails, 
  mutate, 
  canManageVendor, 
  setSnackbar 
}) => {

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCreateVendor = async (vendorData) => {
    try {
      const formVendorData = new FormData();
      
      // Append all vendor data to FormData
      for (const key in vendorData) {
        // Skip undefined/null values and the id field for creation
        if (vendorData[key] !== undefined && vendorData[key] !== null && key !== 'id') {
          // Handle file uploads (logo)
          if (vendorData[key] instanceof File) {
            formVendorData.append(key, vendorData[key]);
          } else {
            formVendorData.append(key, vendorData[key]);
          }
        }
      }
      
      // Determine if we're creating or updating
      if (vendorDetails?.id) {
        // Update existing vendor
        await vendors.update(vendorDetails.id, formVendorData);
        showSnackbar("Informations de l'entreprise mises à jour avec succès");
      } else {
        // Create new vendor
        await vendors.create(formVendorData);
        showSnackbar("Entreprise créée avec succès");
      }
      
      // Refresh vendor data
      mutate();
      
      // Close dialog after successful operation
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          "Erreur lors de l'enregistrement de l'entreprise";
      showSnackbar(errorMessage, "error");
      console.error("Vendor operation error:", error);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      disableEscapeKeyDown={!vendorDetails?.id} // Prevent closing if no vendor exists
    >
      <DialogTitle>
        {vendorDetails?.id ? "Mettre à jour votre entreprise" : "Configurer votre entreprise"}
      </DialogTitle>
      <DialogContent>
        {!vendorDetails?.id && (
          <DialogContentText sx={{ mb: 2 }}>
            Veuillez renseigner les informations de votre entreprise pour commencer. Ces informations seront utilisées pour vos factures, reçus et communications.
          </DialogContentText>
        )}
        <BusinessTab
          vendorDetails={vendorDetails}
          onUpdate={handleCreateVendor}
          canManageVendor={canManageVendor || !vendorDetails?.id} // Allow creation if no vendor exists
          loading={false}
        />
      </DialogContent>
    </Dialog>
  );
};

export default VendorCreateDialog;