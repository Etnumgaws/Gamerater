"use strict";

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

    if (openButton && overlay) {
        openButton.addEventListener("click", () => {
            overlay.classList.remove("hidden");
        });
    }

    if (closeButton && overlay) {
        closeButton.addEventListener("click", () => {
            overlay.classList.add("hidden");
        });
    }

    const reviewForm = document.getElementById("review-form");

    if (reviewForm) {
        reviewForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const post_id = params.get("id");

            const is_positive =
                document.getElementById("positive").checked ? 1 : 0;

            const comment =
                document.getElementById("commento").value;

            await createReview({
                post_id,
                is_positive,
                comment,
            });

            location.reload();
        });
    }

    setupTabs(post, currentUser);
});


function updateFavoriteButton(button, isFavorite) {
    button.textContent = isFavorite ? "★" : "☆";
}


function setupTabs(post, currentUser) {
    const reviewsTab =
        document.getElementById("reviews-tab");

    const commentsTab =
        document.getElementById("comments-tab");

    const reviewsPanel =
        document.getElementById("reviews-panel");

    const commentsPanel =
        document.getElementById("comments-panel");

    const newCommentButton =
        document.getElementById("new-comment-btn");

    const commentFormContainer =
        document.getElementById("comment-form-container");

    const commentForm =
        document.getElementById("comment-form");

    const commentText =
        document.getElementById("comment-text");

    const cancelCommentButton =
        document.getElementById("cancel-comment-btn");

    if (
        !reviewsTab ||
        !commentsTab ||
        !reviewsPanel ||
        !commentsPanel
    ) {
        return;
    }

    let commentsLoaded = false;
    let replyToCommentId = null;

    reviewsTab.addEventListener("click", () => {
        reviewsTab.classList.add("active");
        commentsTab.classList.remove("active");

        reviewsPanel.classList.remove("hidden");
        commentsPanel.classList.add("hidden");
    });

    commentsTab.addEventListener("click", async () => {
        reviewsTab.classList.remove("active");
        commentsTab.classList.add("active");

        reviewsPanel.classList.add("hidden");
        commentsPanel.classList.remove("hidden");

        if (!commentsLoaded) {
            commentsLoaded = true;

            await loadComments(
                post.id,
                currentUser,
                (commentId, commentWrapper) => {
                    replyToCommentId = commentId;

                    if (commentFormContainer) {
                        const replies =
                            commentWrapper.querySelector(".comment-replies");

                        if (replies) {
                            commentWrapper.insertBefore(
                                commentFormContainer,
                                replies
                            );
                        } else {
                            commentWrapper.appendChild(
                                commentFormContainer
                            );
                        }

                        commentFormContainer.classList.remove("hidden");
                    }

                    if (commentText) {
                        commentText.focus();
                    }
                }
            );
        }

        if (currentUser.logged && newCommentButton) {
            newCommentButton.classList.remove("hidden");
        }
    });

    if (newCommentButton) {
        newCommentButton.addEventListener("click", () => {
            replyToCommentId = null;

            if (commentFormContainer) {
                const commentsContainer =
                    document.getElementById("comments-container");

                commentsContainer.parentNode.insertBefore(
                    commentFormContainer,
                    commentsContainer
                );

                commentFormContainer.classList.remove("hidden");
            }

            if (commentText) {
                commentText.focus();
            }
        });
    }

    if (cancelCommentButton) {
        cancelCommentButton.addEventListener("click", () => {
            replyToCommentId = null;

            if (commentFormContainer) {
                commentFormContainer.classList.add("hidden");
            }

            if (commentText) {
                commentText.value = "";
            }
        });
    }

    if (commentForm) {
        commentForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            if (!commentText) {
                return;
            }

            const comment = commentText.value.trim();

            if (!comment) {
                return;
            }

            try {
                await createComment({
                    post_id: post.id,
                    parent_id: replyToCommentId,
                    comment: comment
                });

                replyToCommentId = null;
                commentText.value = "";

                if (commentFormContainer) {
                    commentFormContainer.classList.add("hidden");
                }

                await loadComments(
                    post.id,
                    currentUser,
                    (commentId, commentWrapper) => {
                        replyToCommentId = commentId;

                        if (commentFormContainer) {
                            const replies =
                                commentWrapper.querySelector(".comment-replies");

                            if (replies) {
                                commentWrapper.insertBefore(
                                    commentFormContainer,
                                    replies
                                );
                            } else {
                                commentWrapper.appendChild(
                                    commentFormContainer
                                );
                            }

                            commentFormContainer.classList.remove("hidden");
                        }

                        if (commentText) {
                            commentText.focus();
                        }
                    }
                );

            } catch (err) {
                console.error(err);
            }
        });
    }
}


async function loadComments(postId, currentUser, onReply) {
    const container =
        document.getElementById("comments-container");

    const count =
        document.getElementById("comment-count");

    if (!container) {
        return;
    }

    try {
        const comments = await getComments(postId);

        container.innerHTML = "";

        count.textContent =
            `Discussione (${comments.length})`;

        if (comments.length === 0) {
            const message = document.createElement("p");

            message.className = "font-chiaro";
            message.textContent =
                "Non ci sono ancora commenti. Sii il primo a partecipare alla discussione!";

            container.appendChild(message);

            return;
        }

        const commentMap = new Map();

        comments.forEach((comment) => {
            commentMap.set(comment.id, {
                ...comment,
                replies: []
            });
        });

        const roots = [];

        comments.forEach((comment) => {
            const current =
                commentMap.get(comment.id);

            if (comment.parent_id === null) {
                roots.push(current);
            } else {
                const parent =
                    commentMap.get(comment.parent_id);

                if (parent) {
                    parent.replies.push(current);
                }
            }
        });

        roots.forEach((comment) => {
            container.appendChild(
                createCommentElement(
                    comment,
                    currentUser,
                    onReply,
                    postId
                )
            );
        });

    } catch (err) {
        console.error(err);

        container.innerHTML = "";

        const message = document.createElement("p");

        message.className = "font-chiaro";
        message.textContent =
            "Errore nel caricamento della discussione.";

        container.appendChild(message);
    }
}


function createCommentElement(
    comment,
    currentUser,
    onReply,
    postId
) {
    const wrapper =
        document.createElement("div");

    wrapper.className =
        "discussion-comment";

    const article =
        document.createElement("article");

    article.className =
        "card shadow-sm px-3 py-2 font-chiaro";

    const header =
        document.createElement("div");

    header.className =
        "d-flex justify-content-between align-items-center";

    const username =
        document.createElement("a");

    username.textContent =
        comment.username;

    username.href =
        `user-page.html?id=${comment.user_id}`;

    username.className =
        "link-utente";

    const text =
        document.createElement("p");

    text.textContent =
        comment.comment;

    text.className =
        "mb-2";

    const replyButton =
        document.createElement("button");

    replyButton.type = "button";

    replyButton.textContent =
        "Rispondi";

    replyButton.className =
        "btn btn-outline-dark btn-dark-bg font-chiaro";

    if (!currentUser.logged) {
        replyButton.classList.add("hidden");
    }

    replyButton.addEventListener("click", () => {
        onReply(comment.id, wrapper);
    });

    header.appendChild(username);
    header.appendChild(replyButton);

    article.appendChild(header);
    article.appendChild(text);

    if (
        currentUser.logged &&
        (
            currentUser.user.role === 1 ||
            currentUser.user.id === comment.user_id
        )
    ) {
        const deleteButton =
            document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent =
            "Elimina";

        deleteButton.className =
            "btn btn-danger mt-2";

        deleteButton.addEventListener("click", async () => {
            try {
                await deleteComment(comment.id);

                await loadComments(
                    postId,
                    currentUser,
                    onReply
                );

            } catch (err) {
                console.error(err);
            }
        });

        article.appendChild(deleteButton);
    }

    wrapper.appendChild(article);

    if (comment.replies.length > 0) {
        const replies =
            document.createElement("div");

        replies.className =
            "comment-replies";

        comment.replies.forEach((reply) => {
            replies.appendChild(
                createCommentElement(
                    reply,
                    currentUser,
                    onReply,
                    postId
                )
            );
        });

        wrapper.appendChild(replies);
    }

    return wrapper;
}


function createPost(post, currentUser) {
    const template = document
        .getElementById("post-template")
        .content.cloneNode(true);

    const favoriteButton =
        template.querySelector("#favorite-btn");

    if (currentUser.logged && favoriteButton) {
        isFavorite(post.id).then((favorite) => {
            let isPostFavorite =
                favorite.favorite;

            updateFavoriteButton(
                favoriteButton,
                isPostFavorite
            );

            favoriteButton.addEventListener(
                "click",
                async (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    try {
                        if (isPostFavorite) {
                            await removeFavorite(post.id);
                            isPostFavorite = false;
                        } else {
                            await addFavorite(post.id);
                            isPostFavorite = true;
                        }

                        updateFavoriteButton(
                            favoriteButton,
                            isPostFavorite
                        );

                    } catch (err) {
                        console.error(err);
                    }
                }
            );
        });
    } else if (favoriteButton) {
        favoriteButton.remove();
    }

    if (
        currentUser.logged &&
        (
            currentUser.user.role === 1 ||
            currentUser.user.id === post.user_id
        )
    ) {
        const adminButtons =
            template.querySelector("#admin-buttons");

        if (adminButtons) {
            adminButtons.innerHTML = `
                <button class="btn btn-danger delete-post-btn">
                    Elimina post
                </button>
            `;

            adminButtons
                .querySelector(".delete-post-btn")
                .addEventListener("click", async () => {
                    await deletePost(post.id);

                    window.location.href =
                        "../index.html";
                });
        }
    }

    template.querySelector(".title").textContent =
        post.title;

    const userLink =
        template.querySelector(".username");

    userLink.textContent =
        post.username;

    userLink.href =
        `user-page.html?id=${post.user_id}`;

    const steamLink =
        template.querySelector(".steam-link");

    if (post.steam_link) {
        steamLink.href =
            post.steam_link;
    } else {
        steamLink.remove();
    }

    const itchLink =
        template.querySelector(".itch-link");

    if (post.itch_link) {
        itchLink.href =
            post.itch_link;
    } else {
        itchLink.remove();
    }

    template.querySelector(".long-descr").textContent =
        post.full_descr;

    const screenshotWrapper =
        template.querySelector(".screenshot-wrapper-div");

    const screenshotTrack =
        template.querySelector(".screenshot-track");

    if (post.screenshots.length !== 0) {
        post.screenshots.forEach((screenshot) => {
            const img =
                document.createElement("img");

            img.src =
                `http://localhost:3000/screenshots/${screenshot.id}`;

            img.className =
                "image-big";

            screenshotTrack.appendChild(img);
        });
    } else {
        screenshotWrapper.remove();
    }

    const tagContainer =
        template.querySelector(".tag-container");

    post.tags.forEach((tag) => {
        const a =
            document.createElement("a");

        a.href =
            `../index.html?tag=${tag}`;

        a.textContent =
            tag;

        a.className =
            "card tag-card shadow-sm text-decoration-none px-2 py-1";

        tagContainer.appendChild(a);
    });

    const reviewContainer =
        template.querySelector(".review-container");

    post.reviews.forEach((review) => {
        const article =
            document.createElement("article");

        const user =
            document.createElement("h4");

        const comment =
            document.createElement("p");

        article.className =
            "card px-2 py-2 mb-3";

        if (review.is_positive === 1) {
            article.className +=
                " positiva font-chiaro";
        } else {
            article.className +=
                " negativa font-chiaro";
        }

        user.textContent =
            review.username;

        comment.textContent =
            review.comment;

        comment.className =
            "my-0";

        article.appendChild(user);
        article.appendChild(comment);

        if (
            currentUser.logged &&
            (
                currentUser.user.role === 1 ||
                currentUser.user.id === review.user_id
            )
        ) {
            const deleteBtn =
                document.createElement("button");

            deleteBtn.textContent =
                "Elimina";

            deleteBtn.className =
                "btn btn-danger mt-2";

            deleteBtn.addEventListener(
                "click",
                async () => {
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

    const positivePercentage =
        template.querySelector("#positive-percentage");

    if (post.reviews.length > 0) {
        positivePercentage.textContent =
            `${post.positive_percentage}% positive`;
    } else {
        positivePercentage.remove();
    }

    return template;
}

