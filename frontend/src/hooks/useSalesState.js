import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSales, useVendors } from "./useSWR";
import { sales as SalesApi } from "../services/api";
import generateInvoicePDF from "../utils/invoice";

export const useSalesState = () => {
  const navigate = useNavigate();
  // Local UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedSale, setSelectedSale] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentOption, setPaymentOption] = useState("full");
  const [customAmount, setCustomAmount] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  // API hooks
  const {
    data: sales,
    isLoading: loading,
    mutate,
  } = useSales({
    include_cancelled: true,
    page: currentPage,
    page_size: itemsPerPage,
    search: searchTerm,
  });
  const { data: companyInfo } = useVendors();

  // Derived values
  const totalCount = sales?.count || 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const salesResults = sales?.results || [];
  const salesSummary = sales?.summary || {};

  // Utility
  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  // Handlers
  const handlePageChange = (page) => setCurrentPage(page);

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleViewModeChange = () => {
    const newMode = viewMode === "grid" ? "table" : "grid";
    setViewMode(newMode);
    localStorage.setItem("salesViewMode", newMode);
  };

  const handleChoice = (choice) => {
    handleCancelSale(selectedSale.id, choice);
    setCancelOpen(false);
  };

  const handleCancelSale = async (id, choice) => {
    try {
      let query = "";
      if (choice === "refund") query = "?refund=true";
      else if (choice === "credit") query = "?credit=true";
      await SalesApi.cancelSale(id, query);
      showSnackbar("Vente annulée avec succès !");
      mutate();
      setSelectedSale(null);
    } catch (error) {
      showSnackbar(
        error.response?.data?.error || "Échec de l'annulation de la vente",
        "error"
      );
    }
  };

  const handleDeleteSale = async (id) => {
    if (
      window.confirm(
        "Voulez-vous vraiment supprimer cette vente ? Cette action est irréversible."
      )
    ) {
      try {
        await SalesApi.delete(id);
        mutate();
        showSnackbar("Vente supprimée avec succès !");
      } catch (error) {
        alert(error.response?.data?.error || "Échec de la suppression de la vente", "error");
      }
    }
  };

  const handleAddPayment = (sale) => {
    setPaymentOption("full");
    setCustomAmount("");
    setPaymentModalOpen(true);
    setSelectedSale(sale);
  };

  const handlePaymentSubmit = async () => {
    let amount;
    if (paymentOption === "full") {
      amount = selectedSale.balance_due;
    } else {
      amount = parseFloat(customAmount);
      if (!amount || amount <= 0) {
        showSnackbar("Veuillez saisir un montant valide");
        return;
      }
      if (amount > selectedSale.balance_due) {
        showSnackbar("Le montant ne peut pas dépasser le solde dû", "error");
        return;
      }
    }

    try {
      await SalesApi.addPayment(selectedSale.id, { amount });
      showSnackbar("Paiement enregistré avec succès !");
      mutate();
      setPaymentModalOpen(false);
      setSelectedSale(null);
    } catch (error) {
      showSnackbar(
        error.response?.data?.error || "Échec de l'enregistrement du paiement",
        "error"
      );
    }
  };

  const handleClosePaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedSale(null);
    setPaymentOption("full");
    setCustomAmount("");
  };

  const handleEdit = (id) => {
    navigate(`/sales/${id}/edit`);
  };

  const handleDownloadPDF = async (sale) => {
    generateInvoicePDF(sale, companyInfo);
  };

  return {
    // state
    searchTerm,
    viewMode,
    selectedSale,
    paymentModalOpen,
    paymentOption,
    customAmount,
    currentPage,
    itemsPerPage,
    cancelOpen,
    snackbar,
    salesResults,
    salesSummary,
    loading,
    totalCount,
    totalPages,
    companyInfo,

    // setters
    setCancelOpen,
    setSelectedSale,
    setPaymentOption,
    setCustomAmount,
    setSnackbar,
    setViewMode,

    // handlers
    handlePageChange,
    handleItemsPerPageChange,
    handleSearchChange,
    handleViewModeChange,
    handleChoice,
    handleCancelSale,
    handleDeleteSale,
    handleAddPayment,
    handlePaymentSubmit,
    handleClosePaymentModal,
    handleEdit,
    handleDownloadPDF,
  };
};
