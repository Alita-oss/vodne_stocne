<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

type Village = {
    _id: string;
    name: string;
    code: number;
};

type PriceList = {
    _id: string;
    waterPricePerM3: number;
    sewagePricePerM3: number;
    sewageM3PerPerson: number;
    vatPercentage: number;
};

type BillingPeriod = {
    _id: string;
    isClosed: boolean;
    dateFrom: string;
    dateTo: string;
    priceList: PriceList | string;
};

const { data: villageResponse, pending: villagesPending } = await useFetch<{ villages: Village[] }>('/api/village');

const villages = computed(() => villageResponse.value?.villages ?? []);

const { data: billingPeriodResponse, pending: periodsPending } = await useFetch<{ billingPeriods: BillingPeriod[] }>(
    '/api/billingPeriod',
);

const billingPeriods = computed(() => billingPeriodResponse.value?.billingPeriods ?? []);

const activeBillingPeriod = computed(() => billingPeriods.value.find((period) => !period.isClosed) ?? null);

const activePriceList = computed(() => {
    const priceList = activeBillingPeriod.value?.priceList;

    if (!priceList || typeof priceList === 'string') {
        return null;
    }

    return priceList;
});

const resident = reactive({
    degree: '',
    firstName: '',
    lastName: '',
    streetNumber: null as number | null,
    postalCode: '',
    village: '',
    hasWater: false,
    hasSewage: false,
    waterMeterNumber: '',
    startStateM3: null as number | null,
    endStateM3: null as number | null,
    peopleInHousehold: null as number | null,
});

const isSaving = ref(false);
const errorMessage = ref('');

const selectedVillage = computed(() => villages.value.find((village) => village._id === resident.village));

// ceny z aktualniho ceniku
const waterPricePerM3 = computed(() => activePriceList.value?.waterPricePerM3 ?? 0);

const sewagePricePerM3 = computed(() => activePriceList.value?.sewagePricePerM3 ?? 0);

const sewageM3PerPerson = computed(() => activePriceList.value?.sewageM3PerPerson ?? 0);

const vatPercentage = computed(() => activePriceList.value?.vatPercentage ?? 0);

// spotreba z vodomeru
const consumptionM3 = computed(() => {
    if (resident.startStateM3 === null || resident.endStateM3 === null) {
        return null;
    }

    return resident.endStateM3 - resident.startStateM3;
});

// variabilni symboly
function createVariableSymbol(prefix: string) {
    if (!selectedVillage.value || resident.streetNumber === null) {
        return '';
    }

    const houseNumber = String(resident.streetNumber).padStart(5, '0');

    return `${prefix}${selectedVillage.value.code}${houseNumber}`;
}

const waterVariableSymbol = computed(() => createVariableSymbol('2310'));

const sewageVariableSymbol = computed(() => createVariableSymbol('2321'));

// vypocet vodneho
const waterPriceWithoutVat = computed(() => {
    if (consumptionM3.value === null) return null;

    return consumptionM3.value * waterPricePerM3.value;
});

const waterPriceWithVat = computed(() => {
    if (waterPriceWithoutVat.value === null) return null;

    return waterPriceWithoutVat.value * (1 + vatPercentage.value / 100);
});

// vypocet stocneho podle vodomeru
const sewagePriceWithoutVat = computed(() => {
    if (!resident.hasWater || !resident.hasSewage || consumptionM3.value === null) {
        return null;
    }

    return consumptionM3.value * sewagePricePerM3.value;
});

const sewagePriceWithVat = computed(() => {
    if (sewagePriceWithoutVat.value === null) return null;

    return sewagePriceWithoutVat.value * (1 + vatPercentage.value / 100);
});

// vypocet stocneho podle poctu osob
const sewagePeopleM3 = computed(() => {
    if (resident.hasWater || !resident.hasSewage || resident.peopleInHousehold === null) {
        return null;
    }

    return resident.peopleInHousehold * sewageM3PerPerson.value;
});

const sewagePeoplePriceWithoutVat = computed(() => {
    if (sewagePeopleM3.value === null) return null;

    return sewagePeopleM3.value * sewagePricePerM3.value;
});

const sewagePeoplePriceWithVat = computed(() => {
    if (sewagePeoplePriceWithoutVat.value === null) return null;

    return sewagePeoplePriceWithoutVat.value * (1 + vatPercentage.value / 100);
});

const hasSelectedService = computed(() => resident.hasWater || resident.hasSewage);

function formatPrice(value: number | null) {
    if (value === null) return '—';

    return `${value.toLocaleString('cs-CZ', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} Kč`;
}

async function saveResident() {
    errorMessage.value = '';

    if (!hasSelectedService.value) {
        errorMessage.value = 'Vyberte alespoň jednu službu.';
        return;
    }

    if (!activeBillingPeriod.value || !activePriceList.value) {
        errorMessage.value = 'Není dostupné otevřené fakturační období s ceníkem.';
        return;
    }

    if (!resident.village) {
        errorMessage.value = 'Vyberte obec.';
        return;
    }

    if (
        resident.hasWater &&
        (resident.startStateM3 === null || resident.startStateM3 < 0 || !resident.waterMeterNumber.trim())
    ) {
        errorMessage.value = 'Vyplňte číslo vodoměru a jeho počáteční stav.';
        return;
    }

    if (
        resident.hasWater &&
        resident.endStateM3 !== null &&
        resident.startStateM3 !== null &&
        resident.endStateM3 < resident.startStateM3
    ) {
        errorMessage.value = 'Konečný stav vodoměru nemůže být nižší než počáteční stav.';
        return;
    }

    if (
        !resident.hasWater &&
        resident.hasSewage &&
        (resident.peopleInHousehold === null || resident.peopleInHousehold <= 0)
    ) {
        errorMessage.value = 'Zadejte počet osob v domácnosti.';
        return;
    }

    if (
        resident.hasWater &&
        (!Number.isFinite(Number(resident.waterMeterNumber)) || Number(resident.waterMeterNumber) <= 0)
    ) {
        errorMessage.value = 'Číslo vodoměru musí být platné číslo.';
        return;
    }

    isSaving.value = true;

    try {
        // vytvoreni obyvatele
        const residentResponse = await $fetch<{
            newResident: { _id: string };
        }>('/api/resident', {
            method: 'POST',
            body: {
                degree: resident.degree || undefined,
                firstName: resident.firstName,
                lastName: resident.lastName,
                streetNumber: resident.streetNumber,
                postalCode: Number(resident.postalCode),
                village: resident.village,
                hasWater: resident.hasWater,
                hasSewage: resident.hasSewage,
                waterMeterNumber: resident.hasWater ? Number(resident.waterMeterNumber) : undefined,
                peopleInHousehold: !resident.hasWater ? resident.peopleInHousehold : undefined,
            },
        });

        // vytvoreni spotreby pro aktualni obdobi
        await $fetch('/api/consumption', {
            method: 'POST',
            body: {
                resident: residentResponse.newResident._id,
                billingPeriod: activeBillingPeriod.value._id,

                startStateM3: resident.hasWater ? resident.startStateM3 : undefined,

                endStateM3: resident.hasWater ? resident.endStateM3 : undefined,

                peopleCountSnapshot: !resident.hasWater ? resident.peopleInHousehold : undefined,
            },
        });

        await navigateTo('/residents');
    } catch (error: any) {
        console.error('Chyba při ukládání obyvatele:', error);

        errorMessage.value = error?.data?.message || 'Obyvatele se nepodařilo uložit. Zkontrolujte zadané údaje.';
    } finally {
        isSaving.value = false;
    }
}
</script>

<template>
    <div class="resident-form">
        <div class="page-header">
            <div>
                <h2>Nový obyvatel</h2>
            </div>
        </div>

        <div v-if="villagesPending || periodsPending" class="form-section">Načítám údaje z databáze...</div>

        <div v-else-if="!activeBillingPeriod || !activePriceList" class="form-section">
            <h3>Nelze vytvořit obyvatele</h3>
            <p class="hint">
                V databázi není dostupné otevřené fakturační období s platným ceníkem. Nejdříve vytvořte nové fakturační
                období a přiřaďte mu ceník.
            </p>
        </div>

        <form v-else @submit.prevent="saveResident">
            <div class="form-section">
                <h3>Osobní údaje</h3>

                <div class="form-grid">
                    <label>
                        Titul
                        <input v-model="resident.degree" type="text" placeholder="Např. Ing." />
                    </label>

                    <label>
                        Jméno *
                        <input v-model="resident.firstName" type="text" required />
                    </label>

                    <label>
                        Příjmení *
                        <input v-model="resident.lastName" type="text" required />
                    </label>

                    <label>
                        Č. p. *
                        <input v-model.number="resident.streetNumber" type="number" min="1" required />
                    </label>

                    <label>
                        PSČ *
                        <input v-model="resident.postalCode" type="text" maxlength="6" required />
                    </label>

                    <label>
                        Obec *
                        <select v-model="resident.village" required>
                            <option value="">Vyberte obec</option>
                            <option v-for="village in villages" :key="village._id" :value="village._id">
                                {{ village.name }}
                            </option>
                        </select>
                    </label>
                </div>
            </div>

            <div class="form-section">
                <h3>Vodné a stočné</h3>
                <p class="section-description">Vyberte služby, které se vztahují k danému obyvateli.</p>

                <div class="service-options">
                    <label class="service-option" :class="{ selected: resident.hasWater }">
                        <input v-model="resident.hasWater" type="checkbox" />
                        <span>
                            <strong>Vodné</strong>
                            <small>Připojení k vodovodu</small>
                        </span>
                    </label>

                    <label class="service-option" :class="{ selected: resident.hasSewage }">
                        <input v-model="resident.hasSewage" type="checkbox" />
                        <span>
                            <strong>Stočné</strong>
                            <small>Odvod odpadních vod do kanalizace</small>
                        </span>
                    </label>
                </div>

                <p v-if="!hasSelectedService" class="hint">Zatím není vybraná žádná služba.</p>
            </div>

            <div v-if="resident.hasWater" class="form-section">
                <h3>Údaje o vodoměru</h3>

                <div class="form-grid">
                    <label>
                        Číslo vodoměru *
                        <input v-model="resident.waterMeterNumber" type="text" required />
                    </label>

                    <label>
                        Počáteční stav (m³) *
                        <input v-model.number="resident.startStateM3" type="number" min="0" step="0.01" required />
                    </label>

                    <label>
                        Konečný stav (m³)
                        <input v-model.number="resident.endStateM3" type="number" min="0" step="0.01" />
                    </label>

                    <label>
                        Spotřeba (m³)
                        <input :value="consumptionM3 ?? ''" type="number" readonly />
                    </label>
                </div>

                <p class="hint">
                    Konečný stav se doplní při odečtu vodoměru. Spotřeba se automaticky vypočítá jako rozdíl stavů.
                </p>
            </div>

            <div v-if="resident.hasWater || (resident.hasSewage && !resident.hasWater)" class="form-section">
                <h3>Výpočet služeb</h3>

                <div class="calculation-grid">
                    <!-- vodne -->
                    <div v-if="resident.hasWater" class="calculation-card">
                        <div class="calculation-heading water">
                            <h4>Vodné</h4>
                        </div>

                        <div class="calculation-content">
                            <p>
                                Spotřeba:
                                <strong>{{ consumptionM3 ?? '—' }} m³</strong>
                            </p>

                            <p>
                                Cena za m³:
                                <strong>{{ waterPricePerM3 }} Kč</strong>
                            </p>

                            <div class="calculation-result">
                                <span>Částka bez DPH</span>
                                <strong>{{ formatPrice(waterPriceWithoutVat) }}</strong>
                            </div>

                            <div class="calculation-result">
                                <span>Částka včetně {{ vatPercentage }} % DPH</span>
                                <strong>{{ formatPrice(waterPriceWithVat) }}</strong>
                            </div>

                            <div class="variable-symbol">
                                <span>Variabilní symbol</span>
                                <strong>
                                    {{ waterVariableSymbol || 'Doplní se po výběru obce a č. p.' }}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <!-- stocne podle vodomeru -->
                    <div v-if="resident.hasWater && resident.hasSewage" class="calculation-card">
                        <div class="calculation-heading sewage">
                            <h4>Stočné</h4>
                        </div>

                        <div class="calculation-content">
                            <p>
                                Spotřeba:
                                <strong>{{ consumptionM3 ?? '—' }} m³</strong>
                            </p>

                            <p>
                                Cena za m³:
                                <strong>{{ sewagePricePerM3 }} Kč</strong>
                            </p>

                            <div class="calculation-result">
                                <span>Částka bez DPH</span>
                                <strong>{{ formatPrice(sewagePriceWithoutVat) }}</strong>
                            </div>

                            <div class="calculation-result">
                                <span>Částka včetně {{ vatPercentage }} % DPH</span>
                                <strong>{{ formatPrice(sewagePriceWithVat) }}</strong>
                            </div>

                            <div class="variable-symbol">
                                <span>Variabilní symbol</span>
                                <strong>
                                    {{ sewageVariableSymbol || 'Doplní se po výběru obce a č. p.' }}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <!-- stocne podle poctu osob -->
                    <div v-if="resident.hasSewage && !resident.hasWater" class="calculation-card">
                        <div class="calculation-heading sewage">
                            <h4>Stočné</h4>
                        </div>

                        <div class="calculation-content">
                            <label>
                                Počet osob v domácnosti *
                                <input v-model.number="resident.peopleInHousehold" type="number" min="1" required />
                            </label>

                            <p>
                                Spotřeba na osobu:
                                <strong>{{ sewageM3PerPerson }} m³</strong>
                            </p>

                            <p>
                                Celková spotřeba:
                                <strong>{{ sewagePeopleM3 ?? '—' }} m³</strong>
                            </p>

                            <p>
                                Cena za m³:
                                <strong>{{ sewagePricePerM3 }} Kč</strong>
                            </p>

                            <div class="calculation-result">
                                <span>Částka bez DPH</span>
                                <strong>{{ formatPrice(sewagePeoplePriceWithoutVat) }}</strong>
                            </div>

                            <div class="calculation-result">
                                <span>Částka včetně {{ vatPercentage }} % DPH</span>
                                <strong>{{ formatPrice(sewagePeoplePriceWithVat) }}</strong>
                            </div>

                            <div class="variable-symbol">
                                <span>Variabilní symbol</span>
                                <strong>
                                    {{ sewageVariableSymbol || 'Doplní se po výběru obce a č. p.' }}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <p v-if="errorMessage" class="error-message">
                {{ errorMessage }}
            </p>

            <div class="form-actions">
                <NuxtLink to="/residents">Zrušit</NuxtLink>

                <button type="submit" :disabled="isSaving">
                    {{ isSaving ? 'Ukládám...' : 'Uložit obyvatele' }}
                </button>
            </div>
        </form>
    </div>
</template>

<style scoped lang="scss">
.resident-form {
    max-width: 1000px;
    margin: 0 auto;
}

.page-header {
    margin-bottom: 24px;

    h2 {
        margin: 0 0 6px;
    }

    p {
        margin: 0;
        color: #666;
    }
}

.form-section {
    padding: 24px;
    margin-bottom: 20px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;

    h3 {
        margin-top: 0;
        margin-bottom: 20px;
    }
}

.section-description {
    margin-top: -10px;
    margin-bottom: 20px;
    color: #666;
    font-size: 14px;
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
}

input,
select {
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 14px;
}

.service-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.service-option {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    padding: 16px;
    border: 1px solid #ccc;
    border-radius: 8px;
    cursor: pointer;

    input {
        width: 18px;
        height: 18px;
    }

    span {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    small {
        color: #666;
    }

    &.selected {
        border-color: #2563eb;
        background: #eff6ff;
    }
}

.hint {
    margin-bottom: 0;
    color: #777;
    font-size: 13px;
}

.calculation-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
}

.calculation-card {
    overflow: hidden;
    border: 1px solid #ddd;
    border-radius: 8px;
}

.calculation-heading {
    padding: 14px 18px;

    h4 {
        margin: 0;
        font-size: 16px;
    }

    &.water {
        background: #eff6ff;
        color: #1d4ed8;
    }

    &.sewage {
        background: #ecfdf5;
        color: #047857;
    }
}

.calculation-content {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px;

    p {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        margin: 0;
        font-size: 14px;
    }
}

.calculation-result {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px solid #eee;
    font-size: 14px;
}

.variable-symbol {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
    padding: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;

    span {
        color: #666;
        font-size: 12px;
    }

    strong {
        overflow-wrap: anywhere;
        font-size: 14px;
        letter-spacing: 1px;
    }
}

.error-message {
    margin-bottom: 16px;
    color: #dc2626;
    font-size: 14px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;

    a,
    button {
        padding: 10px 18px;
        border-radius: 6px;
        text-decoration: none;
        border: 1px solid #ccc;
        cursor: pointer;
        font-size: 14px;
    }

    a {
        color: #333;
        background: white;
    }

    button {
        background: #222;
        color: white;

        &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
    }
}

@media (max-width: 700px) {
    .form-grid,
    .service-options,
    .calculation-grid {
        grid-template-columns: 1fr;
    }
}
</style>
