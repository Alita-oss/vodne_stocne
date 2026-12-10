<script setup lang="ts">
import { computed } from 'vue';

type Resident = {
    _id: string;
    hasWater: boolean;
    hasSewage: boolean;
};

type BillingPeriod = {
    _id: string;
    isClosed: boolean;
    dateFrom: string;
    dateTo: string;
};

const { data: residentsData } = await useFetch<{ residents: Resident[] }>('/api/resident');
const { data: periodsData } = await useFetch<{ billingPeriods: BillingPeriod[] }>('/api/billingPeriod');

const residents = computed(() => residentsData.value?.residents ?? []);
const billingPeriods = computed(() => periodsData.value?.billingPeriods ?? []);

const activeBillingPeriod = computed(() => billingPeriods.value.find((period) => !period.isClosed));

const residentCount = computed(() => residents.value.length);

const waterAndSewage = computed(
    () => residents.value.filter((resident) => resident.hasWater && resident.hasSewage).length,
);

const waterOnly = computed(() => residents.value.filter((resident) => resident.hasWater && !resident.hasSewage).length);

const sewageOnly = computed(
    () => residents.value.filter((resident) => !resident.hasWater && resident.hasSewage).length,
);

const serviceTypes = computed(() => [
    { name: 'Voda i stočné', count: waterAndSewage.value },
    { name: 'Pouze vodné', count: waterOnly.value },
    { name: 'Pouze stočné', count: sewageOnly.value },
]);

const maxServiceCount = computed(() => Math.max(...serviceTypes.value.map((item) => item.count), 1));

const periodYear = computed(() => {
    if (!activeBillingPeriod.value) return 'Nenastaveno';

    return new Date(activeBillingPeriod.value.dateFrom).getFullYear();
});
</script>

<template>
    <div class="dashboard">
        <div class="welcome">
            <h2>Vítejte v systému Vodné a stočné!</h2>
        </div>

        <!-- <div class="page-header">
            <div class="period">
                Aktuální období: <strong>{{ periodYear }}</strong>
            </div>
        </div>-->

        <div class="cards">
            <div class="card">
                <span class="card-title">Obyvatelé</span>
                <strong class="card-value">{{ residentCount }}</strong>
                <span class="card-description">zapsaných obyvatel</span>
            </div>

            <div class="card">
                <span class="card-title">Aktuální období</span>
                <strong class="card-value">{{ periodYear }}</strong>
                <span class="card-description">
                    {{ activeBillingPeriod ? 'Probíhající evidence' : 'Není nastaveno aktivní období' }}
                </span>
            </div>
        </div>

        <section class="chart-card">
            <div class="chart-header">
                <h3>Rozdělení obyvatel podle služeb</h3>
            </div>

            <div v-if="residents.length === 0" class="empty-message">Zatím nejsou evidováni žádní obyvatelé.</div>

            <div v-else class="chart">
                <div v-for="item in serviceTypes" :key="item.name" class="chart-item">
                    <div class="chart-label">
                        <span>{{ item.name }}</span>
                        <strong>{{ item.count }}</strong>
                    </div>

                    <div class="chart-track">
                        <div class="chart-bar" :style="{ width: (item.count / maxServiceCount) * 100 + '%' }"></div>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
.dashboard {
    max-width: 1400px;
    margin: 0 auto;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    /*h2 {
        margin: 0 0 6px;
    }*/

    p {
        margin: 0;
        color: #666;
    }
}

.period {
    padding: 10px 16px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
}

.cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 24px;
}

.card {
    padding: 20px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.card-title {
    font-size: 14px;
    color: #666;
}

.card-value {
    font-size: 32px;
}

.card-description {
    font-size: 13px;
    color: #888;
}

.dashboard-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.info-box {
    padding: 20px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;

    h3 {
        margin-top: 0;
    }
}

.year {
    font-size: 36px;
    font-weight: bold;
    margin: 20px 0 10px;
}

.info-box p {
    color: #666;
}

.welcome {
    margin-bottom: 24px;

    h2 {
        margin: 0 0 8px;
    }

    p {
        margin: 0;
        color: #666;
    }
}

.page-header {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 24px;
}

.cards {
    grid-template-columns: repeat(2, 1fr);
}

.chart-card {
    padding: 20px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
}

.chart-header {
    margin-bottom: 24px;

    h3 {
        margin: 0 0 6px;
    }

    p {
        margin: 0;
        color: #666;
        font-size: 14px;
    }
}

.chart {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.chart-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.chart-label {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
}

.chart-track {
    height: 12px;
    background: #eee;
    border-radius: 10px;
    overflow: hidden;
}

.chart-bar {
    height: 100%;
    background: #555;
    border-radius: 10px;
    transition: width 0.3s;
}

.empty-message {
    color: #666;
    font-size: 14px;
}
</style>
