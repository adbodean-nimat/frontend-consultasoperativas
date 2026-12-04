<template>
    <div>
        <Dialog v-model:visible="visible" header="Configuración de Saldo de IVA" :modal="true" :closable="true"
            :style="{ width: '975px' }">
            <SaldoIVAReviewConfig :visible="visible = true" class="mb-2" />
        </Dialog>
        <Panel class="mb-2" toggleable style="border-top-left-radius: 0px; border-top-right-radius: 0px;">
            <template #header>
                <div class="flex items-center gap-2">
                    <i class="pi pi-filter me-2"></i>
                    <span class="font-bold">Filtros de búsqueda</span>
                </div>
            </template>
            <template #toggleicon="{ collapsed }">
                <i class="pi pi-angle-down" v-if="collapsed"></i>
                <i class="pi pi-angle-up" v-else></i>
            </template>
            <template #icons>
                <Button variant="link" class="me-1" icon="pi pi-sliders-h" title="Configuración de Saldo de IVA"
                    @click="visible = true" />
            </template>
            <div class="row g-3 align-items-end mb-4">
                <div class="col-md-2">
                    <label class="field-label">Mes (opcional)</label>
                    <DatePicker v-model="mes" view="month" dateFormat="mm" showIcon fluid />
                </div>
                <div class="col-md-2">
                    <label class="field-label">Año (opcional)</label>
                    <DatePicker v-model="anio" view="year" dateFormat="yy" showIcon fluid />
                </div>
                <div class="col-md-2">
                    <label class="field-label">División</label>
                    <Select v-model="division" :options="divisionOptions" optionLabel="nombre" optionValue="id"
                        placeholder="Seleccionar división" fluid />
                </div>
                <div class="col-md-2">
                    <Button label="Consultar" icon="pi pi-search" :loading="loading" @click="loadReview()" />
                </div>
            </div>
        </Panel>
        <div v-if="result" class="mb-2 text-white">

            <strong>Periodo: </strong>{{ toDateOnly(desde) }} - {{ toDateOnly(hasta) }}
        </div>
        <div v-if="result" class="row g-4 mb-2">
            <div class="col-md-2">
                <div class="summary-card">
                    <div class="summary-heading"><i class="pi pi-arrow-down-left"></i><span>Debito debe</span></div>
                    <strong>{{ formatMoney(debito_debe) }}</strong>
                </div>
            </div>
            <div class="col-md-2">
                <div class="summary-card">
                    <div class="summary-heading"><i class="pi pi-arrow-down-left"></i><span>Credito debe</span></div>
                    <strong>{{ formatMoney(credito_debe) }}</strong>
                </div>
            </div>
            <div class="col-md-2">
                <div class="summary-card">
                    <div class="summary-heading"><i class="pi pi-arrow-up-right"></i><span>Debito haber</span></div>
                    <strong>{{ formatMoney(debito_haber) }}</strong>
                </div>
            </div>
            <div class="col-md-2">
                <div class="summary-card">
                    <div class="summary-heading"><i class="pi pi-arrow-up-right"></i><span>Credito haber</span></div>
                    <strong>{{ formatMoney(credito_haber) }}</strong>
                </div>
            </div>
            <div class="col-md-4">
                <div class="summary-card">
                    <div class="summary-heading"><i class="pi pi-dollar"></i><span>Saldo</span></div>
                    <strong>{{ formatMoney(saldo) }}</strong>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { ref } from "vue";
import { useToast } from "primevue/usetoast";
import Dialog from 'primevue/dialog';
import Panel from "primevue/panel";
import Button from "primevue/button";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import { SaldoIVAMonitorApi } from "@/services/SaldoIVA";
import SaldoIVAReviewConfig from "@/components/saldo-iva/SaldoIVAReviewConfig.vue";

const toast = useToast();
const loading = ref(false);
const visible = ref(false);
const result = ref(null);
const mes = ref(null);
const anio = ref(null);
const division = ref(null);
const divisionOptions = ref([
    { id: 1, nombre: "PRADES SA" },
    { id: 2, nombre: "NIMAT" }
]);
const debito_debe = ref(0);
const debito_haber = ref(0);
const credito_debe = ref(0);
const credito_haber = ref(0);
const saldo = ref(0);
const desde = ref(null);
const hasta = ref(null);

function formatMoney(value) {
    const match = String(value ?? "0.00").match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);
    if (!match) return "$ 0,00";
    const [, sign, integer, decimal = ""] = match;
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `${sign ? "-" : ""}$ ${grouped},${decimal.padEnd(2, "0")}`;
}

function toDateOnly(value) {

    if (!value) return undefined;

    const [anio, mes, dia] = value.split('T')[0].split('-');

    return `${dia}/${mes}/${anio}`;
}

async function loadReview() {
    loading.value = true;
    try {

        if (mes.value === null || anio.value === null) {
            mes.value = new Date();
            anio.value = new Date();
        }

        if (division.value === null) {
            toast.add({ severity: "warn", summary: "Falta seleccionar división", detail: "Debe seleccionar una división para realizar la consulta", life: 5000 });
            loading.value = false;
            return;
        }

        const { data } = await SaldoIVAMonitorApi.review({
            mes: new Date(mes.value).getMonth() + 1,
            anio: new Date(anio.value).getFullYear(),
            division: division.value
        });

        toast.add({ severity: "success", summary: "Consulta realizada con éxito", detail: "Se ha realizado la consulta correctamente", life: 5000 });
        result.value = data.ok ? true : false;
        debito_debe.value = data.rows[0]?.iva_debito_debe;
        debito_haber.value = data.rows[0]?.iva_debito_haber;
        credito_debe.value = data.rows[0]?.iva_credito_debe;
        credito_haber.value = data.rows[0]?.iva_credito_haber;
        saldo.value = data.rows[0]?.saldo_contable_mes;
        desde.value = data.rows[0]?.periodo_desde;
        hasta.value = data.rows[0]?.periodo_hasta;
    } catch (error) {
        toast.add({ severity: "error", summary: "No se pudo realizar la consulta", detail: error.message, life: 5000 });
    } finally { loading.value = false; }
}
</script>

<style scoped>
.field-label {
    display: block;
    margin-bottom: .4rem;
    font-weight: 600;
}

.summary-card {
    height: 100%;
    min-height: 90px;
    padding: 1rem;
    background: #fff;
    border: 1px solid #e3e7ea;
    border-radius: .75rem;
    display: flex;
    flex-direction: column;
    gap: .45rem;
}

.summary-card span {
    color: #6c757d;
    font-size: .85rem;
    text-transform: uppercase;
}

.summary-card strong {
    font-size: 1.15rem;
}

.summary-heading {
    display: flex;
    align-items: center;
    gap: .55rem;
}

.summary-heading i {
    color: #198754;
    font-size: 1.15rem;
}
</style>