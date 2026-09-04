"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        console.error("ID del post mancante");
        return;
    }

    const posts = await getUserPosts(id);

    const pageName = document.getElementById("page-name");

    if (posts.length > 0) {
        pageName.textContent = posts[0].username;
        document.title = `${posts[0].username} - Gamerater`;
    } else {
        pageName.textContent = "Nessun post";
        document.title `Utente - Gamerater`;
    }

    const container = document.getElementById("post-container");

    posts.forEach(post => {
        container.append(createPost(post));
    });
});

function createPost(post) {

    const template = document
        .getElementById("post-template")
        .content
        .cloneNode(true);

    template.querySelector(".title").textContent = post.title;

    const postLink = template.querySelector(".post-link");
    postLink.href = `post.html?id=${post.id}`;

    const steamLink = template.querySelector(".steam-link")
    if (post.steam_link){
        steamLink.href = post.steam_link;
    } else {
        steamLink.remove();
    }

    const itchLink = template.querySelector(".itch-link")
    if (post.itch_link){
        itchLink.href = post.itch_link;
    } else {
        itchLink.remove();
    }

    template.querySelector(".short-descr").textContent = post.short_descr;

    const screenshotWrapper = template.querySelector(".screenshot-wrapper-div");
    const screenshotTrack = template.querySelector(".screenshot-track");

    if(post.screenshots.length != 0) {
        post.screenshots.forEach(screenshot => {

            const img = document.createElement("img");

            img.className = "image-small";
            img.src = `http://localhost:3000/screenshots/${screenshot.id}`;

            screenshotTrack.appendChild(img);
        });
    } else {
        screenshotWrapper.remove();
    }
    

    const tagContainer = template.querySelector(".tag-container");

    post.tags.forEach(tag => {
        
        const a = document.createElement("a");

        a.href = `index.html?tag=${tag}`;
        a.textContent = tag;

        a.className = "card tag-card shadow-sm text-decoration-none px-2 py-1";

        tagContainer.appendChild(a);
    });

    const reviewContainer = template.querySelector(".review-container");

    if(post.reviews.length != 0) {
        post.reviews.forEach(review => {

            const article = document.createElement("article");

            const user = document.createElement("h4");
            const comment = document.createElement("p");

            comment.className = "my-0";
            
            article.className = "card px-2 py-2 mb-3";
            if(review.is_positive === 1) {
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