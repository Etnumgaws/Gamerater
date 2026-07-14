const API_URL = "http://localhost:3000";

async function getUserPosts(user_id) {
    const response = await fetch(`${API_URL}/users/${user_id}/posts`);

    if (!response.ok) {
        throw new Error("Errore nel caricamento dei post");
    }

    return await response.json();
}

async function getPosts() {
    const response = await fetch(`${API_URL}/posts`);

    if (!response.ok) {
        throw new Error("Errore nel caricamento dei post");
    }

    return await response.json();
}

async function getPost(id) {
    const response = await fetch(`${API_URL}/posts/${id}`);

    if (!response.ok) {
        throw new Error("Errore nel caricamento del post");
    }

    return await response.json();
}