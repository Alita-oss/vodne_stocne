<script setup lang="ts">
type PriceListData = {
    _id: string;
    waterPricePerM3: number;
    sewagePricePerM3: number;
    sewageM3PerPerson: number;
    vatPercentage: number;
};

type BillingPeriodData = {
    _id: string;
    isClosed: boolean;
    dateFrom: string;
    dateTo: string;
    priceList: PriceListData | string;
};

type BillingPeriodResponse = {
    billingPeriods: BillingPeriodData[];
    statusCode: number;
};

const { data: response, pending, error, refresh } = await useFetch<BillingPeriodResponse>('/api/billingPeriod');

const billingPeriods = computed(() => response.value?.billingPeriods ?? []);

const currentPeriod = computed(() => billingPeriods.value.find((period) => !period.isClosed));

const currentPriceList = computed(() => {
    const priceList = currentPeriod.value?.priceList;

    return typeof priceList === 'object' ? priceList : null;
});

const showForm = ref(false);
const submitting = ref(false);
const submitError = ref('');
const successMessage = ref('');

const form = reactive({
    year: new Date().getFullYear(),
    waterPricePerM3: 16,
    sewagePricePerM3: 10,
    sewageM3PerPerson: 36,
    vatPercentage: 12,
});

function openForm() {
    submitError.value = '';
    successMessage.value = '';
    showForm.value = true;
}

function closeForm() {
    showForm.value = false;
    submitError.value = '';
}

async function addPriceList() {
    submitError.value = '';
    successMessage.value = '';

    if (!Number.isInteger(form.year) || form.year < 2000 || form.year > 2100) {
        submitError.value = 'Zadej platný rok.';
        return;
    }

    if (
        form.waterPricePerM3 < 0 ||
        form.sewagePricePerM3 < 0 ||
        form.sewageM3PerPerson <= 0 ||
        form.vatPercentage < 0
    ) {
        submitError.value = 'Zkontroluj zadané hodnoty.';
        return;
    }

    submitting.value = true;

    try {
        //vytvoreni noveho ceniku
        const priceListResponse = await $fetch<{ newPriceList: PriceListData }>('/api/priceList', {
            method: 'POST',
            body: {
                waterPricePerM3: form.waterPricePerM3,
                sewagePricePerM3: form.sewagePricePerM3,
                sewageM3PerPerson: form.sewageM3PerPerson,
                vatPercentage: form.vatPercentage,
            },
        });

        // 2. vytvorei fakturacniho obdobi pro cely kalendarni rok
        await $fetch('/api/billingPeriod', {
            method: 'POST',
            body: {
                isClosed: false,
                dateFrom: `${form.year}-01-01`,
                dateTo: `${form.year}-12-31`,
                priceList: priceListResponse.newPriceList._id,
            },
        });

        await refresh();

        successMessage.value = 'Ceník byl úspěšně vytvořen.';
        showForm.value = false;
    } catch (err) {
        submitError.value = err instanceof Error ? err.message : 'Při vytváření ceníku došlo k chybě.';
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div class="page">
        <div class="page-header">
            <div>
                <h2>Ceníky</h2>
                <p>Správa cen vodného a stočného pro jednotlivá období.</p>
            </div>

            <button class="primary-button" type="button" @click="openForm">+ Přidat ceník</button>
        </div>

        <p v-if="successMessage" class="success-message">
            {{ successMessage }}
        </p>

        <p v-if="submitError && !showForm" class="error-message">
            {{ submitError }}
        </p>

        <!-- formular pro novy cenik -->
        <section v-if="showForm" class="form-card">
            <div class="form-header">
                <h3>Nový ceník</h3>
                <button class="close-button" type="button" @click="closeForm">✕</button>
            </div>

            <form @submit.prevent="addPriceList">
                <div class="form-grid">
                    <div class="form-group">
                        <label for="year">Rok fakturačního období</label>
                        <input id="year" v-model.number="form.year" type="number" min="2000" max="2100" required />
                        <small>Období bude od 1. 1. do 31. 12.</small>
                    </div>

                    <div class="form-group">
                        <label for="waterPrice">Vodné za m³ (Kč)</label>
                        <input
                            id="waterPrice"
                            v-model.number="form.waterPricePerM3"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label for="sewagePrice">Stočné za m³ (Kč)</label>
                        <input
                            id="sewagePrice"
                            v-model.number="form.sewagePricePerM3"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label for="sewageNorm">Stočné na osobu (m³/rok)</label>
                        <input
                            id="sewageNorm"
                            v-model.number="form.sewageM3PerPerson"
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label for="vat">DPH (%)</label>
                        <input
                            id="vat"
                            v-model.number="form.vatPercentage"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>
                </div>

                <p v-if="submitError" class="error-message">
                    {{ submitError }}
                </p>

                <div class="form-actions">
                    <button class="secondary-button" type="button" @click="closeForm">Zrušit</button>

                    <button class="primary-button" type="submit" :disabled="submitting">
                        {{ submitting ? 'Ukládám...' : 'Uložit ceník' }}
                    </button>
                </div>
            </form>
        </section>

        <!-- aktualni cenik -->
        <section class="info-card">
            <span>Aktuální ceník</span>

            <strong v-if="currentPeriod">
                {{ new Date(currentPeriod.dateFrom).getFullYear() }}
            </strong>

            <strong v-else>—</strong>

            <p v-if="currentPriceList">
                Vodné: {{ currentPriceList.waterPricePerM3 }} Kč/m³ | Stočné:
                {{ currentPriceList.sewagePricePerM3 }} Kč/m³
            </p>

            <p v-else-if="!currentPeriod">Momentálně není nastaveno žádné otevřené fakturační období.</p>

            <p v-else>Ceník se nepodařilo načíst.</p>
        </section>

        <!-- historie ceniku -->
        <section class="table-card">
            <div class="table-header">
                <h3>Historie ceníků</h3>
                <span>{{ billingPeriods.length }} záznamů</span>
            </div>

            <div v-if="pending" class="empty-message">Načítám ceníky...</div>

            <div v-else-if="error" class="error-message">Nepodařilo se načíst fakturační období.</div>

            <div v-else-if="billingPeriods.length === 0" class="empty-message">
                Zatím nebyly vytvořeny žádné ceníky.
            </div>

            <div v-else class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Rok</th>
                            <th>Vodné / m³</th>
                            <th>Stočné / m³</th>
                            <th>Stočné na osobu</th>
                            <th>DPH</th>
                            <th>Stav</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="period in billingPeriods" :key="period._id">
                            <td>{{ new Date(period.dateFrom).getFullYear() }}</td>

                            <template v-if="typeof period.priceList === 'object'">
                                <td>{{ period.priceList.waterPricePerM3 }} Kč</td>
                                <td>{{ period.priceList.sewagePricePerM3 }} Kč</td>
                                <td>{{ period.priceList.sewageM3PerPerson }} m³</td>
                                <td>{{ period.priceList.vatPercentage }} %</td>
                            </template>

                            <template v-else>
                                <td colspan="4">Ceník nebyl načten</td>
                            </template>

                            <td>
                                <span class="status" :class="{ active: !period.isClosed }">
                                    {{ period.isClosed ? 'Archivní' : 'Aktuální' }}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
.page {
    max-width: 1400px;
    margin: 0 auto;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;

    h2 {
        margin: 0 0 6px;
    }

    p {
        margin: 0;
        color: #666;
    }
}

.primary-button {
    padding: 11px 16px;
    border: 0;
    border-radius: 7px;
    background: #222;
    color: white;
    cursor: pointer;

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
}

.secondary-button,
.close-button {
    padding: 10px 14px;
    border: 1px solid #ddd;
    border-radius: 7px;
    background: white;
    cursor: pointer;
}

.info-card,
.table-card,
.form-card {
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
}

.info-card {
    padding: 20px;
    margin-bottom: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    span,
    p {
        color: #666;
        margin: 0;
        font-size: 14px;
    }

    strong {
        font-size: 30px;
    }
}

.form-card {
    padding: 20px;
    margin-bottom: 24px;
}

.form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h3 {
        margin: 0;
    }
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 7px;

    label {
        font-size: 14px;
        font-weight: 600;
    }

    input {
        padding: 10px 12px;
        border: 1px solid #ccc;
        border-radius: 7px;
        font: inherit;
    }

    small {
        color: #777;
        font-size: 12px;
    }
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 24px;
}

.table-card {
    overflow: hidden;
}

.table-header {
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
        margin: 0;
    }

    span {
        color: #666;
        font-size: 14px;
    }
}

.table-scroll {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
}

th,
td {
    padding: 14px 20px;
    border-top: 1px solid #eee;
    white-space: nowrap;
}

th {
    background: #f8f8f8;
    color: #555;
    font-size: 13px;
}

.status {
    display: inline-block;
    padding: 5px 9px;
    border-radius: 5px;
    background: #eee;
    font-size: 12px;

    &.active {
        background: #e1f3e5;
        color: #216e39;
    }
}

.empty-message {
    padding: 24px 20px;
    color: #666;
    border-top: 1px solid #eee;
}

.error-message {
    color: #b42318;
    margin: 12px 0;
}

.success-message {
    color: #216e39;
    margin-bottom: 16px;
}

@media (max-width: 700px) {
    .page-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }
}
</style>
