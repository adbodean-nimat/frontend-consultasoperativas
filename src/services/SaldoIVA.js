import api from "./api";

const base = "/api/gf/saldoiva";

export const SaldoIVAMonitorApi = {
	review: (params) => api.get(`${base}`, { params }),
};
