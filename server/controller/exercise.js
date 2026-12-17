const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/exercise/getAbl");
const ListAbl = require("../abl/exercise/listAbl");
const CreateAbl = require("../abl/exercise/createAbl");
const UpdateAbl = require("../abl/exercise/updateAbl");
const DeleteAbl = require("../abl/exercise/deleteAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/create", CreateAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;
