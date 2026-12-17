const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/training/getAbl");
const ListAbl = require("../abl/training/listAbl");
const CreateAbl = require("../abl/training/createAbl");
const UpdateAbl = require("../abl/training/updateAbl");
const DeleteAbl = require("../abl/training/deleteAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/create", CreateAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;
