"use strict";

document
    .getElementById("login-form")
    .addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (email.length === 0 || password.length === 0) {
            showAlert("Tutti i campi sono obbligatori");
            return;
        }

        try {
            await login(email, password);

            showAlert("Login effettuato con successo", "success");

            setTimeout(() => {
                window.location.href = "../index.html";
            }, 500);

        } catch (error) {
            showAlert(error.message);
        }
    });