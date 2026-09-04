"use strict";

module.exports = function(req, res, next) {

    if (!req.isAuthenticated()) {

        return res.status(401).json({
            error: "Devi effettuare il login"
        });

    }


    if (req.user.role !== 1) {

        return res.status(403).json({
            error: "Permessi insufficienti"
        });

    }


    next();

};