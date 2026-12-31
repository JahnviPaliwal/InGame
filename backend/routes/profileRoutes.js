const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/profileController");

router.get("/bonds", ctrl.getBonds);
router.get("/profile", ctrl.getOwnProfile);
router.put("/profile", ctrl.updateOwnProfile);
router.delete("/profile", ctrl.deleteAccount);

// Must come before "/profile/:id" or Express would treat "blocked" as an id.
router.get("/profile/blocked", ctrl.getBlockedUsers);

router.get("/profile/:id", ctrl.getProfileById);
router.post("/profile/:id/follow", ctrl.toggleFollow);
router.post("/profile/:id/block", ctrl.toggleBlock);
router.get("/profile/:id/followers", ctrl.getFollowers);
router.get("/profile/:id/following", ctrl.getFollowing);

router.post("/profile/games", ctrl.addGame);
router.put("/profile/games/:itemId", ctrl.updateGame);
router.delete("/profile/games/:itemId", ctrl.deleteGame);


router.post("/profile/skills", ctrl.addSkill);
router.delete("/profile/skills/:name", ctrl.removeSkill);


router.post("/profile/certifications", ctrl.addCertification);
router.delete("/profile/certifications/:itemId", ctrl.deleteCertification);

router.post("/profile/languages", ctrl.addLanguage);
router.delete("/profile/languages/:itemId", ctrl.deleteLanguage);

module.exports = router;
