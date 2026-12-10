<template>
    <div class="codeLists">
        <div class="page-header">
            <div>
                <h2>Číselníky</h2>
                <p>Správa hodnot používaných v systému.</p>
            </div>
        </div>

        <div class="codeLists-grid">
            <div class="codeLists-card">
                <div>
                    <h3>Obce</h3>
                    <p>Správa obcí evidovaných v systému.</p>
                </div>

                <NuxtLink to="codeLists/villages"> Otevřít </NuxtLink>
            </div>

            <div class="codeLists-card">
                <div>
                    <h3>Ceníky</h3>
                    <p>Správa cen vodného a stočného pro jednotlivá období.</p>
                </div>

                <NuxtLink to="codeLists/priceLists"> Otevřít </NuxtLink>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.codeLists {
    max-width: 1200px;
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

.codeLists-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
}

.codeLists-card {
    padding: 24px;

    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;

    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 24px;

    h3 {
        margin: 0 0 8px;
    }

    p {
        margin: 0;
        color: #666;
    }

    a {
        align-self: flex-start;

        padding: 10px 18px;

        border: 1px solid #ccc;
        border-radius: 6px;

        text-decoration: none;
        color: inherit;
    }

    a:hover {
        background: #f5f5f5;
    }
}
</style>
