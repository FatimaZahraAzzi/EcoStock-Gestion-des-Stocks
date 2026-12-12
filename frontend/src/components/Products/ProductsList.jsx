import React from "react";
import { Grid } from "@mui/material";
import { Inventory2 } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard";
import ProductsTable from "./ProductsTable";
import LoadingSkeleton from "../LoadingSkeleton";
import EmptyState from "../EmptyState";

const ProductsList = ({
  products,
  isLoading,
  currentPage,
  handleDeleteClick,
  debouncedSearchQuery,
  categoryFilter,
  onClearFilters,
  viewMode = "grid", // Passed from parent
}) => {
  const navigate = useNavigate();
  const hasFilter = Boolean(debouncedSearchQuery || categoryFilter !== "all");

  // Empty state
  if (isLoading && currentPage === 1) {
    return <LoadingSkeleton />;
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Inventory2 sx={{ fontSize: 40, color: "rgba(0,0,0,0.3)" }} />}
        title={
          hasFilter ? "Aucun produit ne correspond à vos critères" : "Aucun produit trouvé"
        }
        description={
          hasFilter
            ? "Essayez de modifier votre recherche ou vos filtres"
            : "Commencez par ajouter votre premier produit au stock"
        }
        primaryAction={() => navigate("/products/new")}
        primaryLabel={hasFilter ? "Ajouter un produit" : "Ajouter un premier produit"}
        secondaryAction={hasFilter ? onClearFilters : undefined}
        secondaryLabel="Effacer les filtres"
      />
    );
  }

  // Table View
  if (viewMode === "table") {
    return (
      <ProductsTable products={products} handleDeleteClick={handleDeleteClick} />
    );
  }

  // Grid View (Default)
  return (
    <Grid container spacing={3}>
      {products.map((product, index) => (
        <Grid size={{ xs: 12, md: 6, lg: 4 }} key={product.id}>
          <ProductCard
            product={product}
            index={index}
            onDelete={handleDeleteClick}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default ProductsList;
