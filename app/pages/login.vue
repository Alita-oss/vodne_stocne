<script setup>
definePageMeta({
    layout: false,
});
</script>

<template>
    <div class="login-page">
        <div class="login-card">
            <div class="logo">
                <div class="logo-icon">💧</div>
                <h1>Vodné a stočné</h1>
                <p>Informační systém obce</p>
            </div>

            <div class="form-heading">
                <h2></h2>
                <p>Pro pokračování se přihlaste ke svému účtu.</p>
            </div>

            <form class="login-form" @submit.prevent>
                <label for="username">Uživatelské jméno</label>
                <input id="username" type="text" placeholder="Zadejte uživatelské jméno" autocomplete="username" />

                <label for="password">Heslo</label>
                <input id="password" type="password" placeholder="Zadejte heslo" autocomplete="current-password" />

                <button type="submit">Přihlásit se</button>
            </form>

            <p class="login-footer">© 2026 Zdeňka Kameníková</p>
        </div>
    </div>
</template>

<style scoped lang="scss">
.login-page {
    min-height: 100vh;
    padding: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f3f5f8;
}

.login-card {
    width: 100%;
    max-width: 430px;
    padding: 36px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    box-shadow: 0 10px 35px rgb(0 0 0 / 5%);
}

.logo {
    margin-bottom: 36px;
    text-align: center;

    h1 {
        margin: 12px 0 6px;
        font-size: 25px;
    }

    p {
        margin: 0;
        color: #777;
        font-size: 14px;
    }
}

.logo-icon {
    width: 60px;
    height: 60px;
    margin: 0 auto;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: #e7f1fb;
    font-size: 30px;
}

.form-heading {
    margin-bottom: 24px;

    h2 {
        margin: 0 0 8px;
        font-size: 21px;
    }

    p {
        margin: 0;
        color: #777;
        font-size: 14px;
        line-height: 1.5;
    }
}

.login-form {
    display: flex;
    flex-direction: column;

    label {
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 500;
    }

    input {
        width: 100%;
        margin-bottom: 20px;
        padding: 12px;
        border: 1px solid #d1d5db;
        border-radius: 7px;
        background: white;
        font-size: 14px;
        box-sizing: border-box;

        &:focus {
            outline: 2px solid #b9d7f5;
            border-color: #6599cc;
        }
    }

    button {
        margin-top: 4px;
        padding: 13px;
        border: 0;
        border-radius: 7px;
        background: #222;
        color: white;
        font-size: 15px;
        cursor: pointer;

        &:hover {
            background: #444;
        }
    }
}

.login-footer {
    margin: 30px 0 0;
    color: #888;
    font-size: 12px;
    text-align: center;
}

@media (max-width: 480px) {
    .login-card {
        padding: 26px 20px;
    }
}
</style>
