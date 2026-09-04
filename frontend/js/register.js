"use strict";

document
  .getElementById("registration-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (username.length === 0 || email.length === 0 || password.length === 0) {
      alert("Tutti i campi sono obbligatori");
      return;
    }

    if (username.length < 3 || username.length > 30) {
      alert("Lo username deve contenere tra 3 e 30 caratteri");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      alert("Email non valida");
      return;
    }

    if (password.length < 8) {
      alert("La password deve contenere almeno 8 caratteri");
      return;
    }

    try {
      await register(username, email, password);

      alert("Registrazione completata con successo");
      window.location.href = "login.html";
    } catch (error) {
      alert(error.message);
    }
  });
