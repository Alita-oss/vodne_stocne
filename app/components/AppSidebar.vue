<template>
    <aside class="sidebar">
        <div class="logo">
            <div>LOGO</div>
            <span>Vodné a stočné</span>
        </div>

        <nav class="navigation">
            <NuxtLink to="/dashboard"> Přehled </NuxtLink>

            <NuxtLink to="/residents"> Obyvatelé </NuxtLink>

            <NuxtLink to="/prints"> Tisky </NuxtLink>

            <NuxtLink to="/codeLists"> Číselníky </NuxtLink>
        </nav>
    </aside>
</template>

<style scoped lang="scss">
.sidebar {
    width: 240px;
    min-height: 100vh;
    padding: 24px 16px;
    background: #f5f7f9;
}

.logo {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 40px;
    font-weight: 600;
}

.navigation {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.navigation a {
    padding: 12px 14px;
    border-radius: 8px;
    text-decoration: none;
}

.navigation a:hover {
    background: #e9edf1;
}

.navigation a.router-link-active {
    background: #e1e7ec;
    font-weight: 600;
}
</style>
