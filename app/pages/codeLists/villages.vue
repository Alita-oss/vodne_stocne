<script setup lang="ts">
import { computed } from 'vue';

type Village = {
    _id: string;
    name: string;
    code: number;
};

const { data, pending, error } = await useFetch<{ villages: Village[] }>('/api/village');

const villages = computed(() => data.value?.villages ?? []);
</script>

<template>
    <div class="page">
        <div class="page-header">
            <div>
                <h2>Obce</h2>
                <p>Správa obcí používaných v evidenci obyvatel.</p>
            </div>
        </div>

        <section class="summary-card">
            <span>Počet evidovaných obcí</span>
            <strong>{{ villages.length }}</strong>
        </section>

        <section class="table-card">
            <div class="table-header">
                <h3>Seznam obcí</h3>
            </div>

            <div v-if="pending" class="table-message">Načítání obcí...</div>

            <div v-else-if="error" class="table-message error">Nepodařilo se načíst obce.</div>

            <div v-else-if="villages.length === 0" class="table-message">Zatím nejsou evidovány žádné obce.</div>

            <div v-else class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Název obce</th>
                            <th>Kód obce</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="village in villages" :key="village._id">
                            <td>{{ village.name }}</td>
                            <td>{{ village.code }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
.page {
    max-width: 1200px;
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

.summary-card,
.table-card {
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
}

.summary-card {
    padding: 20px;
    margin-bottom: 24px;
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

.table-card {
    overflow: hidden;
}

.table-header {
    padding: 20px;

    h3 {
        margin: 0;
    }
}

.table-scroll {
    overflow-x: auto;
}

.table-message {
    padding: 20px;
    border-top: 1px solid #eee;
    color: #666;
}

.table-message.error {
    color: #c0392b;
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
}

th {
    background: #f8f8f8;
    color: #555;
    font-size: 13px;
}

@media (max-width: 700px) {
    .page-header {
        align-items: flex-start;
        flex-direction: column;
    }
}
</style>
