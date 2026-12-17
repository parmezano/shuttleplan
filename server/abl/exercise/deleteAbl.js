const Ajv = require("ajv");
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn

const exerciseDao = require("../../dao/exercise-dao.js");
const trainingDao = require("../../dao/training-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 32, maxLength: 32 },
  },
  required: ["id"],
  additionalProperties: false,
};

async function DeleteAbl(req, res) {
  try {
    const dtoIn = req.body || {};

    // validate input
    const unsupportedKeyList = Object.keys(dtoIn).filter(
      (key) => !Object.keys(schema.properties).includes(key)
    );
    const valid = ajv.validate(schema, dtoIn);
    if (!valid) {
      res.status(400).json({
        code: "invalidDtoIn",
        message: "DtoIn is not valid.",
        validationError: ajv.errors,
      });
      return;
    }

    // check that the exercise exists
    if (!exerciseDao.get(dtoIn.id)) {
      res.status(404).json({
        code: "exerciseNotFound",
        message: "Exercise does not exist.",
        id: dtoIn.id,
      });
      return;
    }

    // check that the exercise is not included in any training
    const trainingList = trainingDao.listByExerciseId(dtoIn.id);
    if (trainingList.length) {
      res.status(400).json({
        code: "exerciseInUse",
        message: "Exercise is included in one or more trainings.",
        id: dtoIn.id,
        trainingIdList: trainingList.map((training) => training.id),
      });
      return;
    }

    // remove exercise from persistent storage
    exerciseDao.remove(dtoIn.id);

    // return properly filled dtoOut
    const dtoOut = {};
    if (unsupportedKeyList.length) {
      dtoOut.warnings = [
        {
          code: "unsupportedKeys",
          message: "DtoIn contains unsupported keys.",
          unsupportedKeyList,
        },
      ];
    }
    res.json(dtoOut);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = DeleteAbl;
