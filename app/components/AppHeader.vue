<script setup>
import { ref } from 'vue';

const menuOpen = ref(false);
</script>

<template>
    <header class="header">
        <h1></h1>

        <div class="user-menu">
            <button class="user-button" type="button" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
                <span class="avatar">Z</span>

                <span class="user-info">
                    <strong>Zdeňka Kameníková</strong>
                    <small>Administrátor</small>
                </span>

                <span class="arrow">{{ menuOpen ? '▲' : '▼' }}</span>
            </button>

            <div v-if="menuOpen" class="dropdown">
                <div class="dropdown-heading">
                    <strong>Zdeňka Kameníková</strong>
                    <span>Administrátor</span>
                </div>

                <button type="button" class="dropdown-item" @click="menuOpen = false">Můj účet</button>

                <div class="separator"></div>

                <button type="button" class="dropdown-item logout" @click="menuOpen = false">Odhlásit se</button>
            </div>
        </div>
    </header>
</template>

<style scoped lang="scss">
.header {
    min-height: 64px;
    padding: 12px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border-bottom: 1px solid #ddd;
    background: white;

    h1 {
        margin: 0;
        font-size: 20px;
    }
}

.user-menu {
    position: relative;
}

.user-button {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 10px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: white;
    color: #222;
    text-align: left;
    cursor: pointer;

    &:hover {
        background: #f5f5f5;
    }
}

.avatar {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: #e5e7eb;
    font-weight: 600;
}

.user-info {
    display: flex;
    flex-direction: column;
    gap: 3px;

    strong {
        font-size: 13px;
    }

    small {
        color: #777;
        font-size: 12px;
    }
}

.arrow {
    margin-left: 4px;
    color: #666;
    font-size: 10px;
}

.dropdown {
    position: absolute;
    z-index: 20;
    top: calc(100% + 8px);
    right: 0;
    width: 230px;
    padding: 8px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 10px;
    box-shadow: 0 8px 24px rgb(0 0 0 / 10%);
}

.dropdown-heading {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;

    strong {
        font-size: 13px;
    }

    span {
        color: #777;
        font-size: 12px;
    }
}

.dropdown-item {
    width: 100%;
    padding: 11px 12px;
    border: 0;
    border-radius: 6px;
    background: white;
    color: #333;
    text-align: left;
    cursor: pointer;

    &:hover {
        background: #f5f5f5;
    }
}

.separator {
    height: 1px;
    margin: 5px 0;
    background: #eee;
}

.logout {
    color: #b42318;
}

@media (max-width: 600px) {
    .header {
        padding: 12px;
    }

    .user-info {
        display: none;
    }
}
</style>
