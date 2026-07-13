const API_URL = "http://localhost:3000";

async function getPosts() {
    const response = await fetch(`${API_URL}/posts`);

    if (!response.ok) {
        throw new Error("Errore nel caricamento dei post");
    }

    return await response.json();
}