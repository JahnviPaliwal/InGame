const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/peopleController");

router.get("/people", ctrl.searchPeople);
router.get("/people/suggested", ctrl.suggestedPeople);
router.get("/people/mentions", ctrl.mentionSearch);

module.exports = router;
