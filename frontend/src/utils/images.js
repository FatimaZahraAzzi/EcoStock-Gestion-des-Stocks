// Photos d'illustration (servies depuis /public/images, compatibles avec le base path Vite)
const base = import.meta.env.BASE_URL || '/'

export const IMAGES = {
  port: `${base}images/port-logistique.jpg`,
  inventaire: `${base}images/entrepot-inventaire.jpg`,
  entrepotIntelligent: `${base}images/entrepot-intelligent.jpg`,
  atelier: `${base}images/atelier-production.jpg`,
  conditionnement: `${base}images/ligne-conditionnement.jpg`,
}

// Image de bandeau associée à chaque section de l'application
export const getPageImage = (pathname = '/') => {
  if (pathname.startsWith('/products')) return IMAGES.inventaire
  if (pathname.startsWith('/warehouses')) return IMAGES.entrepotIntelligent
  if (pathname.startsWith('/stock-movements')) return IMAGES.entrepotIntelligent
  if (pathname.startsWith('/suppliers')) return IMAGES.port
  if (pathname.startsWith('/purchase-orders')) return IMAGES.port
  if (pathname.startsWith('/reports')) return IMAGES.atelier
  if (pathname.startsWith('/sales')) return IMAGES.conditionnement
  if (pathname.startsWith('/customers')) return IMAGES.conditionnement
  return IMAGES.entrepotIntelligent
}
