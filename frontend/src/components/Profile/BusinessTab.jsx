import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  useTheme,
  alpha,
  Stack,
  Avatar,
} from "@mui/material";
import { Edit, Save, Cancel, Upload } from "@mui/icons-material";

function BusinessTab({ vendorDetails, onUpdate, canManageVendor, loading }) {
  const [vendorForm, setVendorForm] = useState({
    name: "",
    tagline: "",
    business_type: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    gstin: "",
    pan_number: "",
    payment_terms: "Net 30",
    credit_limit: "0",
    currency: "MAD",
    tax_rate: "18.0",
    website: "",
    logo: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const theme = useTheme();

  // Check if we're in creation mode (no vendor exists)
  const isCreationMode = !vendorDetails?.id;

  useEffect(() => {
    if (vendorDetails && vendorDetails.id) {
      setVendorForm(vendorDetails);
      setLogoPreview(vendorDetails.logo || null);
      setIsEditing(false);
    } else {
      // Creation mode - enable editing by default
      setIsEditing(true);
    }
  }, [vendorDetails]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVendorForm({ ...vendorForm, logo: file });
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    await onUpdate(vendorForm);
    // Don't set isEditing to false here - let parent component handle dialog close
  };

  const handleCancel = () => {
    if (isCreationMode) {
      // Reset to initial empty state for creation
      setVendorForm({
        name: "",
        tagline: "",
        business_type: "",
        contact_person: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        postal_code: "",
        country: "India",
        gstin: "",
        pan_number: "",
        payment_terms: "Net 30",
        credit_limit: "0",
        currency: "MAD",
        tax_rate: "18.0",
        website: "",
        logo: null,
      });
      setLogoPreview(null);
    } else {
      // Reset to original vendor details for editing
      setVendorForm(vendorDetails);
      setLogoPreview(vendorDetails.logo || null);
      setIsEditing(false);
    }
  };

  if (!canManageVendor && !isCreationMode) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Vous n&apos;avez pas la permission de gérer les informations de l&apos;entreprise.
      </Alert>
    );
  }

  return (
    <Card elevation={isCreationMode ? 0 : undefined}>
      <CardContent sx={{ p: 4 }}>
        {/* Header Section */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {/* Business Logo */}
            <Avatar
              src={logoPreview}
              alt="Business Logo"
              sx={{
                width: 64,
                height: 64,
                borderRadius: 2,
                border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                objectFit: "cover",
              }}
            />
            <Box>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {isCreationMode ? "Créer votre entreprise" : "Informations de l'entreprise"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {isCreationMode 
                  ? "Configurez le profil de votre entreprise pour commencer"
                  : "Gérez les informations et paramètres de votre entreprise"}
              </Typography>
            </Box>
          </Box>

          {/* Action Buttons - Only show for existing vendors */}
          {!isCreationMode && (
            <>
              {!isEditing ? (
                <Button
                  variant="contained"
                  startIcon={<Edit />}
                  onClick={() => setIsEditing(true)}
                  sx={{ borderRadius: 3 }}
                >
                  Modifier l&apos;entreprise
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    startIcon={<Cancel />}
                    onClick={handleCancel}
                    sx={{ borderRadius: 3 }}
                  >
                    Annuler
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSave}
                    disabled={loading}
                    sx={{ borderRadius: 3 }}
                  >
                    Enregistrer
                  </Button>
                </Stack>
              )}
            </>
          )}
        </Box>

        {/* Logo Upload (only in edit mode or creation mode) */}
        {(isEditing || isCreationMode) && (
          <Box sx={{ mb: 3 }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<Upload />}
              sx={{ borderRadius: 3 }}
            >
              {logoPreview ? "Changer le logo" : "Importer un logo"}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleLogoChange}
              />
            </Button>
            {logoPreview && (
              <Box sx={{ mt: 2 }}>
                <Avatar
                  src={logoPreview}
                  alt="Logo Preview"
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: 2,
                    objectFit: "cover",
                  }}
                />
              </Box>
            )}
          </Box>
        )}

        {/* Form Fields */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Nom de l'entreprise"
              required
              value={vendorForm.name || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, name: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl
              fullWidth
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
            >
              <InputLabel>Type d&apos;activité</InputLabel>
              <Select
                value={vendorForm.business_type || ""}
                onChange={(e) =>
                  setVendorForm({
                    ...vendorForm,
                    business_type: e.target.value,
                  })
                }
                sx={{
                  "& .MuiFilledInput-root": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
              >
                <MenuItem value="retail">🏪 Commerce de détail</MenuItem>
                <MenuItem value="restaurant">🍽️ Restauration</MenuItem>
                <MenuItem value="service">🔧 Prestataire de services</MenuItem>
                <MenuItem value="wholesale">📦 Grossiste</MenuItem>
                <MenuItem value="other">🏢 Autre</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Personne de contact"
              value={vendorForm.contact_person || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, contact_person: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="E-mail"
              type="email"
              required
              value={vendorForm.email || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, email: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Téléphone"
              required
              value={vendorForm.phone || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, phone: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Slogan"
              value={vendorForm.tagline || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, tagline: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Site web"
              type="url"
              value={vendorForm.website || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, website: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="N° TVA / GST"
              value={vendorForm.gstin || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, gstin: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="N° SIREN / PAN"
              value={vendorForm.pan_number || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, pan_number: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Conditions de paiement"
              value={vendorForm.payment_terms || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, payment_terms: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Plafond de crédit"
              type="number"
              value={vendorForm.credit_limit || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, credit_limit: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">DH</InputAdornment>
                ),
              }}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Taux de taxe"
              type="number"
              value={vendorForm.tax_rate || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, tax_rate: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Adresse de l'entreprise"
              multiline
              rows={3}
              required
              value={vendorForm.address || ""}
              onChange={(e) =>
                setVendorForm({ ...vendorForm, address: e.target.value })
              }
              disabled={!isEditing && !isCreationMode}
              variant={isEditing || isCreationMode ? "outlined" : "filled"}
              sx={{
                "& .MuiFilledInput-root": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
            />
          </Grid>
        </Grid>

        {/* Save Button for Creation Mode */}
        {isCreationMode && (
          <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<Save />}
              onClick={handleSave}
              disabled={loading || !vendorForm.name || !vendorForm.email || !vendorForm.phone || !vendorForm.address}
              sx={{ borderRadius: 3, px: 4 }}
            >
              Créer l&apos;entreprise
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default BusinessTab;
