<template>
    <div>
        <DataTable :value="data" dataKey="division" :loading="loading" emptyMessage="No hay datos disponibles"
            :pt="{ table: { style: 'min-width: 50rem' } }">
            <Column field="division" header="División" style="width: 150px" />
            <Column field="empresa" header="Empresa" style="width: 200px">
                <template #body="{ data }">
                    <InputText v-model="data.empresa" :aria-label="`Empresa, división ${data.division}`" fluid
                        @change="saveField(data, 'empresa')" />
                </template>
            </Column>
            <Column field="cuenta_iva_debito" header="Cuenta IVA Débito" style="width: 200px">
                <template #body="{ data }">
                    <InputText v-model="data.cuenta_iva_debito"
                        :aria-label="`Cuenta IVA Débito, división ${data.division}`" fluid
                        @change="saveField(data, 'cuenta_iva_debito')" />
                </template>
            </Column>
            <Column field="cuenta_iva_credito" header="Cuenta IVA Crédito" style="width: 200px">
                <template #body="{ data }">
                    <InputText v-model="data.cuenta_iva_credito"
                        :aria-label="`Cuenta IVA Crédito, división ${data.division}`" fluid
                        @change="saveField(data, 'cuenta_iva_credito')" />
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "primevue/usetoast";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import InputText from "primevue/inputtext";
import { SaldoIVAParametrosApi } from "@/services/SaldoIVA";

const toast = useToast();
const loading = ref(false);
const props = defineProps({
    visible: {
        type: Boolean,
        required: true
    }
});

const data = ref([]);
const savesByDivision = new Map();

async function loadData() {
    loading.value = true;
    try {
        const { data: response } = await SaldoIVAParametrosApi.get();
        for (const row of response.rows) {
            savesByDivision.set(row.division, { saved: { ...row }, pending: Promise.resolve() });
        }
        data.value = response.rows;
        if (data.value.length === 0) {
            toast.add({ severity: "info", summary: "No hay datos disponibles", life: 3000 });
        } else {
            toast.add({ severity: "success", summary: "Datos cargados correctamente", life: 3000 });
        }
    } catch (error) {
        console.error("Error al cargar los parámetros de IVA:", error);
        toast.add({ severity: "error", summary: "Error al cargar los parámetros de IVA", life: 3000 });
    } finally {
        loading.value = false;
    }
}

onMounted(async () => {
    if (props.visible) {
        await loadData();
    }
});

function saveField(row, field) {
    const value = row[field];
    const save = savesByDivision.get(row.division);

    // El PUT envía toda la fila, así que cada cambio parte del último guardado confirmado.
    save.pending = save.pending.then(async () => {
        if (value === save.saved[field]) return;

        if (value === "") {
            if (row[field] === value) row[field] = save.saved[field];
            toast.add({ severity: "warn", summary: "El campo no puede quedar vacío", life: 3000 });
            return;
        }

        const updated = { ...save.saved, [field]: value };
        try {
            const { data: response } = await SaldoIVAParametrosApi.update(
                updated.division, updated.empresa, updated.cuenta_iva_debito, updated.cuenta_iva_credito
            );
            if (!response.rows?.length) throw new Error("La API no actualizó la división");

            save.saved = updated;
            toast.add({ severity: "success", summary: "Dato actualizado correctamente", life: 3000 });
        } catch (error) {
            if (row[field] === value) row[field] = save.saved[field];
            console.error("Error al actualizar el dato:", error);
            toast.add({ severity: "error", summary: "Error al actualizar el dato", life: 3000 });
        }
    });
}
</script>

<style></style>
