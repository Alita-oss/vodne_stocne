<template>
    <div class="prints">
        <div class="page-header">
            <div>
                <h2>Tisky</h2>
                <p>Vytváření a tisk dokumentů.</p>
            </div>
        </div>

        <div class="print-list">
            <div class="print-card">
                <div>
                    <h3>Tisk platebních dokladů</h3>
                    <p>Vytvoření platebních dokladů pro obyvatele.</p>
                </div>

                <button>Vytvořit</button>
            </div>

            <div class="print-card">
                <div>
                    <h3>Přehled dlužníků</h3>
                    <p>Seznam obyvatel s neuhrazenými platbami.</p>
                </div>

                <button>Vytvořit</button>
            </div>

            <div class="print-card">
                <div>
                    <h3>Přehled plateb</h3>
                    <p>Přehled uhrazených a neuhrazených plateb.</p>
                </div>

                <button>Vytvořit</button>
            </div>

            <div class="print-card">
                <div>
                    <h3>Evidence obyvatel</h3>
                    <p>Přehled evidovaných obyvatel.</p>
                </div>

                <button>Vytvořit</button>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.prints {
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

.print-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.print-card {
    display: flex;
    justify-content: space-between;
    align-items: center;

    padding: 20px;

    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;

    h3 {
        margin: 0 0 6px;
    }

    p {
        margin: 0;
        color: #666;
    }

    button {
        padding: 10px 18px;
        border: 1px solid #ccc;
        border-radius: 6px;
        background: #222;
        color: white;
        cursor: pointer;
    }
}
</style>
