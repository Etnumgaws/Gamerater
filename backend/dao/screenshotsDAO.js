"use strict";

const db = require("../db/database");

function getScreenshotById(screenshotId, callback) {
    db.get(
        `
        SELECT image, mime_type
        FROM screenshots
        WHERE id = ?
        `,
        [screenshotId],
        callback
    );
}

module.exports = {
    getScreenshotById
};