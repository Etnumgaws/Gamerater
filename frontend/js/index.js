document.addEventListener("DOMContentLoaded", async () => {
    
    const params = new URLSearchParams(
        window.location.search
    );


    const posts = await getPosts(
        params.toString()
    );

    const container = document.getElementById("post-container");

    posts.forEach((post) => {
        container.append(createPostCard(post));
    });

    const overlay = document.getElementById("create-post-overlay");
    const newPostBtn = document.getElementById("new-post-btn");
    const closeOverlay = document.getElementById("close-overlay");

    if (newPostBtn && overlay) {
        newPostBtn.addEventListener("click", () => {
            overlay.classList.remove("hidden");
        });
    }

    if (closeOverlay && overlay) {
        closeOverlay.addEventListener("click", () => {
            overlay.classList.add("hidden");
        });
    }

    const createPostForm = document.getElementById("create-post-form");

    createPostForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(createPostForm);

        for (const value of formData.entries()) {
            console.log(value);
        }

        try {
            const response = await createPost(formData);

            console.log(response);

            overlay.classList.add("hidden");

            createPostForm.reset();
        } catch (err) {
            console.error(err);
        }
    });
});

function createPostCard(post) {
    const template = document
        .getElementById("post-template")
        .content.cloneNode(true);

    template.querySelector(".title").textContent = post.title;

    const userLink = template.querySelector(".username");
    userLink.textContent = post.username;
    userLink.href = `pages/user-page.html?id=${post.user_id}`;

    const postLink = template.querySelector(".post-link");
    postLink.href = `pages/post.html?id=${post.id}`;

    const steamLink = template.querySelector(".steam-link");
    if (post.steam_link) {
        steamLink.href = post.steam_link;
    } else {
        steamLink.remove();
    }

    const itchLink = template.querySelector(".itch-link");
    if (post.itch_link) {
        itchLink.href = post.itch_link;
    } else {
        itchLink.remove();
    }

    template.querySelector(".short-descr").textContent = post.short_descr;

    const screenshotWrapper = template.querySelector(".screenshot-wrapper-div");
    const screenshotTrack = template.querySelector(".screenshot-track");

    if (post.screenshots.length != 0) {
        post.screenshots.forEach((screenshot) => {
            const img = document.createElement("img");

            img.className = "image-small";
            img.src = `http://localhost:3000/screenshots/${screenshot.id}`;

            screenshotTrack.appendChild(img);
        });
    } else {
        screenshotWrapper.remove();
    }

    const tagContainer = template.querySelector(".tag-container");

    post.tags.forEach((tag) => {
        const a = document.createElement("a");

        a.href = `index.html?tag=${tag}`;
        a.textContent = tag;

        a.className = "card tag-card shadow-sm text-decoration-none px-2 py-1";

        tagContainer.appendChild(a);
    });

    const reviewContainer = template.querySelector(".review-container");

    if (post.reviews.length != 0) {
        post.reviews.forEach((review) => {
            const article = document.createElement("article");

            const user = document.createElement("h4");
            const comment = document.createElement("p");

            comment.className = "my-0";

            article.className = "card px-2 py-2 mb-3";
            if (review.is_positive === 1) {
                article.className += " positiva";
            } else {
                article.className += " negativa";
            }

            user.textContent = review.username;
            comment.textContent = review.comment;

            article.appendChild(user);
            article.appendChild(comment);
            reviewContainer.appendChild(article);
        });
    } else {
        reviewContainer.remove();
    }

    return template;
}
