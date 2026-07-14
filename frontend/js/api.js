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

async function logout() {

    const response = await fetch(`${API_URL}/users/logout`, {
        method: "POST",
        credentials: "include"
    });


    return await response.json();

}

async function register(username, email, password) {

    const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username,
            email,
            password
        })
    });


    const data = await response.json();


    if (!response.ok) {
        throw new Error(data.error);
    }


    return data;
}

async function login(email, password) {

    const response = await fetch(`${API_URL}/users/login`, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        credentials: "include",

        body: JSON.stringify({
            email,
            password
        })
    });


    const data = await response.json();


    if(!response.ok) {
        throw new Error(data.error);
    }


    return data;
}

async function getCurrentUser() {

    const response = await fetch(`${API_URL}/users/me`, {
        credentials: "include"
    });

    return await response.json();

}