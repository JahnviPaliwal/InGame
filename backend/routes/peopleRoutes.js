const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/peopleController");

router.get("/people", ctrl.searchPeople);
router.get("/people/suggested", ctrl.suggestedPeople);

module.exports = router;
