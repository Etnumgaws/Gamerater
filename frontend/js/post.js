document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        console.error("ID del post mancante");
        return;
    }

    const post = await getPost(id);
    const currentUser = await getCurrentUser();

    document.title = `${post.title} - Gamerater`;

    const container = document.getElementById("post-container");

    container.append(createPost(post, currentUser));

    const overlay = document.getElementById("review-overlay");
    const openButton = document.getElementById("new-review-btn");
    const closeButton = document.getElementById("close-review-overlay");

    if (currentUser.logged && openButton) {
        openButton.classList.remove("hidden");
    }

    if(openButton && overlay) {

        openButton.addEventListener("click", () => {
            overlay.classList.remove("hidden");
        });
    }

    if(closeButton && overlay) {

        closeButton.addEventListener("click", () => {
            overlay.classList.add("hidden");
        });
    }

    const reviewForm = document.getElementById("review-form");

    if(reviewForm) {

        reviewForm.addEventListener("submit", async e => {

            e.preventDefault();

            const post_id = params.get("id");

            const is_positive =
                document.getElementById("positive").checked ? 1 : 0;

            const comment =
                document.getElementById("commento").value;

            const result = await createReview({
                post_id,
                is_positive,
                comment
            });

            console.log(result);

            location.reload();

        });
    }
});

function createPost(post, currentUser) {

    const template = document
        .getElementById("post-template")
        .content
        .cloneNode(true);

    if(currentUser.logged && currentUser.user.role === 1) {

        const adminButtons =
            template.querySelector("#admin-buttons");

        if(adminButtons) {

            adminButtons.innerHTML = `
                <button class="btn btn-danger delete-post-btn">
                    Elimina post
                </button>
            `;

            adminButtons
            .querySelector(".delete-post-btn")
            .addEventListener("click", async()=>{

                const result = await deletePost(post.id);

                console.log(result);

                window.location.href = "../index.html";

            });
        }
    }

    template.querySelector(".title").textContent = post.title;

    const userLink = template.querySelector(".username");

    userLink.textContent = post.username;
    userLink.href = `user-page.html?id=${post.user_id}`;

    const steamLink = template.querySelector(".steam-link");

    if(post.steam_link) {

        steamLink.href = post.steam_link;

    } else {

        steamLink.remove();

    }

    const itchLink = template.querySelector(".itch-link");

    if(post.itch_link) {

        itchLink.href = post.itch_link;

    } else {

        itchLink.remove();

    }

    template.querySelector(".long-descr").textContent =
        post.full_descr;

    const screenshotWrapper =
        template.querySelector(".screenshot-wrapper-div");

    const screenshotTrack =
        template.querySelector(".screenshot-track");

    if(post.screenshots.length !== 0) {
        post.screenshots.forEach(screenshot => {
            const img = document.createElement("img");

            img.src =
                `http://localhost:3000/screenshots/${screenshot.id}`;

            img.className = "image-big";

            screenshotTrack.appendChild(img);

        });

    } else {
        screenshotWrapper.remove();
    }

    const tagContainer =
        template.querySelector(".tag-container");

    post.tags.forEach(tag => {

        const a = document.createElement("a");

        a.href = `../index.html?tag=${tag}`;

        a.textContent = tag;

        a.className =
            "card tag-card shadow-sm text-decoration-none px-2 py-1";

        tagContainer.appendChild(a);

    });

    const reviewContainer =
        template.querySelector(".review-container");

    post.reviews.forEach(review => {

        const article = document.createElement("article");


        const user = document.createElement("h4");

        const comment = document.createElement("p");

        article.className =
            "card px-2 py-2 mb-3";

        if(review.is_positive === 1) {

            article.className += " positiva";

        } else {

            article.className += " negativa";

        }

        user.textContent = review.username;

        comment.textContent = review.comment;

        comment.className = "my-0";

        article.appendChild(user);

        article.appendChild(comment);

        if(currentUser.logged && currentUser.user.role === 1) {

            const deleteBtn =
                document.createElement("button");

            deleteBtn.textContent = "Elimina";

            deleteBtn.className =
                "btn btn-danger mt-2";

            deleteBtn.addEventListener(
                "click",
                async()=>{

                    await deleteReview(review.id);
                    location.reload();
                }
            );
            article.appendChild(deleteBtn);

        }

        reviewContainer.appendChild(article);
    });


    const reviewCount =
        template.querySelector("#review-count");


    reviewCount.textContent +=
        ` (${post.reviews.length})`;



    return template;

}