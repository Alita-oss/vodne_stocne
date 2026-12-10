<script setup lang="ts"></script>

<template>
    <div class="layout">
        <AppSidebar />

        <div class="content">
            <AppHeader />

            <main class="main">
                <NuxtPage />
            </main>

            <AppFooter />
        </div>
    </div>
</template>

<style scoped lang="scss">
.layout {
    display: flex;
    min-height: 100vh;
}

.content {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.main {
    flex: 1;
    padding: 24px;
    background: #f9fafb;
}
</style>
