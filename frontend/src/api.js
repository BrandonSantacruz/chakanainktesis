/**
 * Re-exportación centralizada del cliente API hacia el backend Express (Puerto 4000)
 */
import { api } from './services/api.js';

export { api };
export default api;

