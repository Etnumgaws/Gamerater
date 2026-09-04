"use strict";

const express = require("express");
const router = express.Router();

const screenshotsDAO = require("../dao/screenshotsDAO");

function isValidId(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}

// GET /screenshots/:id
router.get("/:id", (req, res) => {
    const screenshotId = req.params.id;

    if (!isValidId(screenshotId)) {
        return res.status(400).json({
            error: "ID dello screenshot non valido"
        });
    }

    screenshotsDAO.getScreenshotById(screenshotId, (err, screenshot) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (!screenshot) {
            return res.status(404).json({
                error: "Screenshot non trovato"
            });
        }

        res.set("Content-Type", screenshot.mime_type);
        res.send(screenshot.image);
    });
});

module.exports = router;