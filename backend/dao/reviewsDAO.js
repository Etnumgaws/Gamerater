"use strict";

const db = require("../db/database");

function getPostById(
    postId,
    callback
) {
    db.get(
        `
        SELECT id
        FROM posts
        WHERE id = ?
        `,
        [postId],
        callback
    );
}


function getReviewById(
    reviewId,
    callback
) {
    db.get(
        `
        SELECT
            id,
            user_id
        FROM reviews
        WHERE id = ?
        `,
        [reviewId],
        callback
    );
}


function createReview(
    postId,
    userId,
    isPositive,
    comment,
    callback
) {
    db.run(
        `
        INSERT INTO reviews
        (
            post_id,
            user_id,
            is_positive,
            comment
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            postId,
            userId,
            isPositive,
            comment
        ],
        function (err) {
            callback(
                err,
                this ? this.lastID : null
            );
        }
    );
}


function deleteReview(
    reviewId,
    callback
) {
    db.run(
        `
        DELETE FROM reviews
        WHERE id = ?
        `,
        [reviewId],
        function (err) {
            callback(
                err,
                this ? this.changes : 0
            );
        }
    );
}


module.exports = {
    getPostById,
    getReviewById,
    createReview,
    deleteReview
};