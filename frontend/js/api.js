"use strict";

const API_URL = "http://localhost:3000";

async function getUserPosts(user_id) {
    const response = await fetch(`${API_URL}/users/${user_id}/posts`);

    if (!response.ok) {
        throw new Error("Errore nel caricamento dei post");
    }

    return await response.json();
}

async function getPosts(query = "") {
    const response = await fetch(`${API_URL}/posts?${query}`);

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

    if (!response.ok) {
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

async function createPost(formData) {
    const response = await fetch(`${API_URL}/posts`, {
        method: "POST",
        credentials: "include",
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.error);
        return null;
    }

    return data;
}

async function createReview(data) {
    const response = await fetch(
        "http://localhost:3000/reviews",
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok) {
        alert(result.error);
        return null;
    }

    return result;
}

async function deletePost(id) {
    const response = await fetch(
        `http://localhost:3000/posts/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    return await response.json();
}

async function deleteReview(id) {
    const response = await fetch(
        `http://localhost:3000/reviews/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    return await response.json();
}