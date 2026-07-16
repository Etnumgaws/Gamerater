console.log("header.js caricato");

document.addEventListener("DOMContentLoaded", async () => {

    console.log("DOM pronto");

    const userButtons = document.getElementById("user-buttons");

    if (!userButtons)
        return;


    const data = await getCurrentUser();
    console.log(data);


    if (data.logged) {

        userButtons.innerHTML = `
            <a id="new-post-btn" class="btn btn-outline-dark hidden">
                + Post
            </a>

            <a class="btn btn-outline-dark" href="/frontend/pages/user-page.html?id=${data.user.id}">
                ${data.user.username}
            </a>

            <button id="logout-btn" class="btn btn-outline-dark">
                Logout
            </button>
        `;


        document
            .getElementById("logout-btn")
            .addEventListener("click", async () => {

                await logout();

                window.location.reload();

            });


    } else {

        userButtons.innerHTML = `
            <a class="btn btn-outline-dark" href="/frontend/pages/login.html">
                Login
            </a>
        `;

    }

    const newPostBtn = document.getElementById("new-post-btn");
    const overlay = document.getElementById("create-post-overlay");

    if (newPostBtn && overlay) {
        newPostBtn.classList.remove("hidden");
        newPostBtn.addEventListener("click", () => {
            overlay.classList.remove("hidden");
        });
    }


    if (document.getElementById("search-form")) {
        document
        .getElementById("search-form")
        .addEventListener("submit", e => {

            e.preventDefault();


            const q =
                document.getElementById("searchbar").value;


            const tag =
                document.getElementById("tag-search").value;


            const params = new URLSearchParams();


            if (q)
                params.append("q", q);


            if (tag)
                params.append("tag", tag);



            window.location.href =
                `index.html?${params.toString()}`;

        });
    }

    
});