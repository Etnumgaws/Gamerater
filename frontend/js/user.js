"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        console.error("ID utente mancante");
        return;
    }

    try {
        const user = await getUser(id);
        const posts = await getUserPosts(id);
        const favorites = await getUserFavorites(id);

        document.title = `${user.username} - Gamerater`;

        document.getElementById("profile-username").textContent =
            user.username;

        const roleElement =
            document.getElementById("profile-role");

        if (user.role === 1) {
            roleElement.textContent = "Amministratore";
        } else {
            roleElement.textContent = "Utente";
        }

        document.getElementById("profile-post-count").textContent =
            posts.length;

        const postsTab =
            document.getElementById("posts-tab");

        const favoritesTab =
            document.getElementById("favorites-tab");

        const postsPanel =
            document.getElementById("posts-panel");

        const favoritesPanel =
            document.getElementById("favorites-panel");

        const postsContainer =
            document.getElementById("posts-container");

        const favoritesContainer =
            document.getElementById("favorites-container");


        function showPosts() {

            postsTab.classList.add("active");
            favoritesTab.classList.remove("active");

            postsPanel.classList.remove("hidden");
            favoritesPanel.classList.add("hidden");

            if (postsContainer.children.length > 0) {
                return;
            }

            if (posts.length === 0) {

                const message =
                    document.createElement("p");

                message.className =
                    "font-chiaro";

                message.textContent =
                    "Questo utente non ha ancora pubblicato nessun post.";

                postsContainer.appendChild(message);

                return;
            }

            posts.forEach(post => {

                postsContainer.appendChild(
                    createPost(post)
                );

            });
        }


        function showFavorites() {

            postsTab.classList.remove("active");
            favoritesTab.classList.add("active");

            postsPanel.classList.add("hidden");
            favoritesPanel.classList.remove("hidden");

            if (favoritesContainer.children.length > 0) {
                return;
            }

            if (favorites.length === 0) {

                const message =
                    document.createElement("p");

                message.className =
                    "font-chiaro";

                message.textContent =
                    "Questo utente non ha ancora aggiunto post ai preferiti.";

                favoritesContainer.appendChild(message);

                return;
            }

            favorites.forEach(post => {

                favoritesContainer.appendChild(
                    createPost(post)
                );

            });
        }


        postsTab.addEventListener(
            "click",
            showPosts
        );

        favoritesTab.addEventListener(
            "click",
            showFavorites
        );


        showPosts();

    } catch (err) {

        console.error(err);

    }
});


function createPost(post) {

    const template = document
        .getElementById("post-template")
        .content
        .cloneNode(true);


    template.querySelector(".title").textContent =
        post.title;


    template.querySelector(".short-descr").textContent =
        post.short_descr;


    const postLink =
        template.querySelector(".post-link");

    postLink.href =
        `post.html?id=${post.id}`;


    const steamLink =
        template.querySelector(".steam-link");

    if (post.steam_link) {
        steamLink.href = post.steam_link;
    } else {
        steamLink.remove();
    }


    const itchLink =
        template.querySelector(".itch-link");

    if (post.itch_link) {
        itchLink.href = post.itch_link;
    } else {
        itchLink.remove();
    }


    const screenshotWrapper =
        template.querySelector(".screenshot-wrapper-div");

    const screenshotTrack =
        template.querySelector(".screenshot-track");


    if (
        post.screenshots &&
        post.screenshots.length > 0
    ) {

        post.screenshots.forEach(screenshot => {

            const img =
                document.createElement("img");

            img.src =
                `http://localhost:3000/screenshots/${screenshot.id}`;

            img.className =
                "image-small";

            img.alt =
                `Screenshot di ${post.title}`;

            screenshotTrack.appendChild(img);

        });

    } else {

        screenshotWrapper.remove();

    }


    const tagContainer =
        template.querySelector(".tag-container");


    if (
        post.tags &&
        post.tags.length > 0
    ) {

        post.tags.forEach(tag => {

            const a =
                document.createElement("a");

            a.href =
                `../index.html?tag=${encodeURIComponent(tag)}`;

            a.textContent =
                tag;

            a.className =
                "card tag-card shadow-sm text-decoration-none px-2 py-1";

            tagContainer.appendChild(a);

        });

    } else {

        tagContainer.remove();

    }


    const reviewContainer =
        template.querySelector(".review-container");


    if (
        post.reviews &&
        post.reviews.length > 0
    ) {

        post.reviews.forEach(review => {

            const article =
                document.createElement("article");

            article.className =
                "card px-2 py-2 mb-3";


            if (review.is_positive === 1) {

                article.className +=
                    " positiva font-chiaro";

            } else {

                article.className +=
                    " negativa font-chiaro";

            }


            const user =
                document.createElement("h4");

            user.textContent =
                review.username;


            const comment =
                document.createElement("p");

            comment.textContent =
                review.comment;

            comment.className =
                "my-0";


            article.appendChild(user);
            article.appendChild(comment);

            reviewContainer.appendChild(article);

        });

    } else {

        reviewContainer.remove();

    }


    return template;
}