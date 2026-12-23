import React from "react";
import {
  Card,
  CardContent,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Box,
  Tooltip,
  IconButton,
} from "@mui/material";
import {
  Search as SearchIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";

const CustomerFilters = ({
  searchTerm,
  filterType,
  onSearchChange,
  onFilterChange,
}) => {
  return (
    <Card sx={{ mb: 3, borderRadius: 2 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              placeholder="Rechercher par nom, e-mail ou téléphone..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 8, md: 4 }}>
            <FormControl fullWidth>
              <InputLabel>Filtrer par type</InputLabel>
              <Select
                value={filterType}
                label="Filtrer par type"
                onChange={(e) => onFilterChange(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">Tous les types</MenuItem>
                <MenuItem value="individual">Particulier</MenuItem>
                <MenuItem value="business">Entreprise</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default CustomerFilters;