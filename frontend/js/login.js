document
    .getElementById("login-form")
    .addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;


        try {

            const result = await login(email, password);

            console.log(result);

            window.location.href = "../index.html";


        } catch(error) {

            console.log(error.message);

        }

    });