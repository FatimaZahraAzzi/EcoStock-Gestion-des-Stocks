import React from "react";
import {
  Box,
  Button,
  Grid,
  IconButton,
  Typography,
  Chip,
  Stack,
  TextField,
  InputAdornment,
  Paper,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { Search, Clear, GridView, ViewList } from "@mui/icons-material";

const ProductFilters = ({
  searchQuery,
  onSearchChange,
  onClearSearch,
  categoryFilter,
  onCategoryChange,
  categories,
  sortBy,
  onSortChange,
  sortOrder,
  onSortOrderToggle,
  totalCount,
  debouncedSearchQuery,
  isLoading,
  currentPage,
  onClearFilters,
  viewMode = "grid",
  onViewModeChange,
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        mb: 4,
        borderRadius: 3,
        border: "1px solid rgba(0,0,0,0.06)",
      }}
    >
      <Grid
        container
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
      >
        {/* Search Field */}
        <Grid size={{ xs: 12, md: 5 }}>
          <TextField
            fullWidth
            placeholder="Rechercher par nom, SKU ou description..."
            value={searchQuery}
            onChange={onSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton onClick={onClearSearch} size="small">
                    <Clear />
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                "& fieldset": { borderColor: "rgba(0,0,0,0.1)" },
              },
            }}
          />
        </Grid>

        {/* Category Filter */}
        <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
          <TextField
            select
            label="Catégorie"
            value={categoryFilter}
            onChange={onCategoryChange}
            fullWidth
            size="small"
            SelectProps={{ native: true }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          >
            <option value="all">Toutes les catégories</option>
            {categories?.map((category) => (
              <option key={category?.id} value={category?.id}>
                {category?.name}
              </option>
            ))}
          </TextField>
        </Grid>

        {/* Sort By */}
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <TextField
            select
            label="Trier par"
            value={sortBy}
            onChange={onSortChange}
            fullWidth
            size="small"
            SelectProps={{ native: true }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          >
            <option value="name">Nom</option>
            <option value="selling_price">Prix</option>
            <option value="stock_quantity">Stock</option>
            <option value="created_at">Date de création</option>
          </TextField>
        </Grid>

        {/* Sort Order Toggle */}
        <Grid size={{ xs: 6, sm: 4, md: 1.25 }}>
          <Button
            variant="outlined"
            onClick={onSortOrderToggle}
            fullWidth
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              height: 40,
            }}
          >
            {sortOrder === "asc" ? "A-Z" : "Z-A"}
          </Button>
        </Grid>

        {/* View Mode Toggle */}
        <Grid size={{ xs: 6, sm: 4, md: 1.25 }}>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newView) => {
              if (newView !== null) {
                onViewModeChange(newView);
              }
            }}
            fullWidth
            size="small"
            sx={{
              height: 40,
              "& .MuiToggleButton-root": {
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.12)",
                "&.Mui-selected": {
                  bgcolor: "primary.main",
                  color: "white",
                  "&:hover": {
                    bgcolor: "primary.dark",
                  },
                },
              },
            }}
          >
            <ToggleButton value="grid" aria-label="grid view">
              <GridView fontSize="small" />
            </ToggleButton>
            <ToggleButton value="table" aria-label="table view">
              <ViewList fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
        </Grid>
      </Grid>

      {/* Results Info */}
      <Box mt={2}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ whiteSpace: "nowrap" }}
        >
          {isLoading && currentPage > 1 ? (
            <CircularProgress size={16} sx={{ mr: 1 }} />
          ) : null}
          {totalCount > 0 && `${totalCount.toLocaleString()} résultats`}
          {debouncedSearchQuery && ` pour « ${debouncedSearchQuery} »`}
        </Typography>
      </Box>

      {/* Active Filters */}
      {(debouncedSearchQuery || categoryFilter !== "all") && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          mt={2}
        >
          <Typography variant="body2" color="text.secondary">
            Filtres actifs :
          </Typography>
          {debouncedSearchQuery && (
            <Chip
              label={`Recherche : ${debouncedSearchQuery}`}
              onDelete={onClearSearch}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
          {categoryFilter !== "all" && (
            <Chip
              label={`Catégorie : ${categoryFilter}`}
              onDelete={() => onCategoryChange({ target: { value: "all" } })}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
          <Button
            size="small"
            onClick={onClearFilters}
            sx={{ ml: 1, textTransform: "none" }}
          >
            Tout effacer
          </Button>
        </Stack>
      )}
    </Paper>
  );
};

export default ProductFilters;
