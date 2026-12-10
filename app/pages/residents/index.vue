<script setup lang="ts">
import { computed, ref } from 'vue';

type Village = {
    _id: string;
    name: string;
    code: number;
};

type Resident = {
    _id: string;
    firstName: string;
    lastName: string;
    streetNumber: number;
    hasWater: boolean;
    hasSewage: boolean;
    village: Village;
};

const { data, pending, error } = await useFetch<{ residents: Resident[] }>('/api/resident');

const residents = computed(() => data.value?.residents ?? []);

const searchName = ref('');
const searchVillage = ref('');
const searchStreetNumber = ref('');
const searchVariableSymbol = ref('');

const villages = computed(() => {
    return [...new Map(residents.value.map((resident) => [resident.village._id, resident.village])).values()].sort(
        (a, b) => a.name.localeCompare(b.name, 'cs'),
    );
});

const filteredResidents = computed(() => {
    const name = searchName.value.trim().toLocaleLowerCase('cs');
    const streetNumber = searchStreetNumber.value.trim();
    const variableSymbol = searchVariableSymbol.value.trim();

    return residents.value.filter((resident) => {
        const fullName = `${resident.firstName} ${resident.lastName}`.toLocaleLowerCase('cs');

        const matchesName =
            !name ||
            fullName.includes(name) ||
            resident.firstName.toLocaleLowerCase('cs').includes(name) ||
            resident.lastName.toLocaleLowerCase('cs').includes(name);

        const matchesVillage = !searchVillage.value || resident.village?._id === searchVillage.value;

        const matchesStreetNumber = !streetNumber || String(resident.streetNumber).includes(streetNumber);

        const waterSymbol = `2310${resident.village?.code}${String(resident.streetNumber).padStart(5, '0')}`;
        const sewageSymbol = `2321${resident.village?.code}${String(resident.streetNumber).padStart(5, '0')}`;

        const matchesVariableSymbol =
            !variableSymbol ||
            (resident.hasWater && waterSymbol.includes(variableSymbol)) ||
            (resident.hasSewage && sewageSymbol.includes(variableSymbol));

        return matchesName && matchesVillage && matchesStreetNumber && matchesVariableSymbol;
    });
});

const isSearching = computed(
    () =>
        !!searchName.value.trim() ||
        !!searchVillage.value ||
        !!searchStreetNumber.value.trim() ||
        !!searchVariableSymbol.value.trim(),
);
</script>

<template>
    <div class="residents">
        <div class="page-header">
            <div>
                <h2>Obyvatelé</h2>
                <p>Evidence obyvatel v systému vodného a stočného.</p>
            </div>

            <NuxtLink to="/residents/new" class="add-button"> + Přidat obyvatele </NuxtLink>
        </div>

        <div class="cards">
            <div class="info-card">
                <span>Celkem obyvatel</span>
                <strong>{{ residents.length }}</strong>
            </div>

            <div class="info-card">
                <span>Počet evidovaných obcí</span>
                <strong>{{ villages.length }}</strong>
            </div>
        </div>

        <div class="search">
            <input v-model="searchName" type="text" placeholder="Jméno nebo příjmení" />

            <select v-model="searchVillage">
                <option value="">Všechny obce</option>
                <option v-for="village in villages" :key="village._id" :value="village._id">
                    {{ village.name }}
                </option>
            </select>

            <input v-model="searchStreetNumber" type="text" placeholder="Č. p." />

            <input v-model="searchVariableSymbol" type="text" placeholder="Variabilní symbol" />
        </div>

        <div v-if="pending" class="message">Načítání obyvatel...</div>

        <div v-else-if="error" class="message error">Nepodařilo se načíst obyvatele.</div>

        <div v-else-if="!isSearching" class="message">Pro zobrazení obyvatel začněte vyhledávat pomocí polí výše.</div>

        <div v-else-if="filteredResidents.length === 0" class="message">Nebyli nalezeni žádní obyvatelé.</div>

        <div v-else class="table-container">
            <div class="results-info">Nalezeno obyvatel: {{ filteredResidents.length }}</div>

            <table>
                <thead>
                    <tr>
                        <th>Příjmení</th>
                        <th>Jméno</th>
                        <th>Č. p.</th>
                        <th>Obec</th>
                        <th>Vodné</th>
                        <th>Stočné</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="resident in filteredResidents" :key="resident._id">
                        <td>{{ resident.lastName }}</td>
                        <td>{{ resident.firstName }}</td>
                        <td>{{ resident.streetNumber }}</td>
                        <td>{{ resident.village?.name }}</td>
                        <td>{{ resident.hasWater ? 'Ano' : 'Ne' }}</td>
                        <td>{{ resident.hasSewage ? 'Ano' : 'Ne' }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style scoped lang="scss">
.residents {
    max-width: 1400px;
    margin: 0 auto;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h2 {
        margin: 0 0 6px;
    }

    p {
        margin: 0;
        color: #666;
    }
}

.add-button {
    padding: 10px 16px;
    background: #222;
    color: white;
    text-decoration: none;
    border-radius: 6px;
}

.cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 24px;
}

.info-card {
    padding: 20px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    span {
        color: #666;
        font-size: 14px;
    }

    strong {
        font-size: 30px;
    }
}

.search {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 20px;

    input,
    select {
        width: 100%;
        box-sizing: border-box;
        padding: 12px;
        border: 1px solid #ccc;
        border-radius: 6px;
        font-size: 14px;
        background: white;
    }
}

.table-container {
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    overflow: hidden;
}

.results-info {
    padding: 14px 16px;
    color: #666;
    font-size: 13px;
    border-bottom: 1px solid #eee;
}

.message {
    padding: 24px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    color: #666;
}

.message.error {
    color: #c0392b;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th,
td {
    padding: 12px 16px;
    text-align: left;
    border-bottom: 1px solid #eee;
}

th {
    background: #f5f5f5;
}

tr:last-child td {
    border-bottom: none;
}

@media (max-width: 700px) {
    .page-header {
        align-items: flex-start;
        flex-direction: column;
        gap: 16px;
    }

    .search {
        grid-template-columns: 1fr;
    }

    .cards {
        grid-template-columns: 1fr;
    }
}
</style>
