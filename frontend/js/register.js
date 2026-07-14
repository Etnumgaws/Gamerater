document
    .getElementById("registration-form")
    .addEventListener("submit", async (event) => {

        event.preventDefault();

        const username = document.getElementById("username").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;


        try {

            const response = await register(
                username,
                email,
                password
            );

            console.log(response);

            window.location.href = "login.html";


        } catch(error) {

            console.log(error.message);

        }

    });