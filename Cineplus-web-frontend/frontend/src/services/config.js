// URL base del backend; vacía = ruta relativa /api (Vite la reenvía). Va aparte porque Jest no entiende import.meta.
export const BASE_URL = import.meta.env?.VITE_API_URL || '';
