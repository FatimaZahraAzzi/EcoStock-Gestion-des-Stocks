// Unité monétaire de l'application : Dirham marocain (DH)
export const CURRENCY_CODE = 'MAD';
export const CURRENCY_SYMBOL = 'DH';

export const formatCurrency = (value) => {
    const amount = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(parseFloat(value || 0));
    return `${amount} ${CURRENCY_SYMBOL}`;
};

export const formatNumber = (value) => {
    return new Intl.NumberFormat('fr-FR').format(value);
};

export const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

export const getShortDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
        month: 'short',
        day: 'numeric'
    });
};
