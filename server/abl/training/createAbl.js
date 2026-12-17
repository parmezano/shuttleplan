const Ajv = require("ajv");
const addFormats = require("ajv-formats").default;
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn
addFormats(ajv);

const trainingDao = require("../../dao/training-dao.js");
const exerciseDao = require("../../dao/exercise-dao.js");
const { addExerciseDetails } = require("./trainingHelper.js");

const schema = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1, maxLength: 100 },
    date: { type: "string", format: "date" },
    targetGroup: { type: "string", maxLength: 100 },
    note: { type: "string", maxLength: 1000 },
    exerciseList: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 32, maxLength: 32 },
    },
  },
  required: ["name", "date", "exerciseList"],
  additionalProperties: false,
};

async function CreateAbl(req, res) {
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
    // default values
    dtoIn.targetGroup = dtoIn.targetGroup || "";
    dtoIn.note = dtoIn.note || "";

    // load available exercises
    const exerciseMap = exerciseDao.getExerciseMap();

    // check that every exercise in exerciseList exists
    const missingIdList = [...new Set(dtoIn.exerciseList)].filter(
      (exerciseId) => !exerciseMap[exerciseId]
    );
    if (missingIdList.length) {
      res.status(400).json({
        code: "exerciseNotFound",
        message: "One or more exercises do not exist.",
        exerciseIdList: missingIdList,
      });
      return;
    }

    // store training to persistent storage
    const training = trainingDao.create(dtoIn);

    // return properly filled dtoOut
    const dtoOut = addExerciseDetails(training, exerciseMap);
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

module.exports = CreateAbl;
