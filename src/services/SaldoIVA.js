import api from "./api";

const base = "/api/gf/saldoiva";

export const SaldoIVAMonitorApi = {
	review: (params) => api.get(`${base}`, { params }),
};

export const SaldoIVAParametrosApi = {
	get: () => api.get(`${base}/parametros`),
	update: (division, empresa, cuenta_iva_debito, cuenta_iva_credito) =>
		api.put(`${base}/parametros/`, {
			division,
			empresa,
			cuenta_iva_debito,
			cuenta_iva_credito,
		}),
	insert: (data) => api.post(`${base}/parametros`, data),
	delete: (id) => api.delete(`${base}/parametros/${id}`),
};
