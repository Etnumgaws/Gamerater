"use strict";

document
  .getElementById("login-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (email.length === 0 || password.length === 0) {
      alert("Tutti i campi sono obbligatori");
      return;
    }

    try {
      await login(email, password);

      alert("Login effettuato con successo");
      window.location.href = "../index.html";
    } catch (error) {
      alert(error.message);
    }
  });
