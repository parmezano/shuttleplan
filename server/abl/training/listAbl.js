const Ajv = require("ajv");
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn

const trainingDao = require("../../dao/training-dao.js");
const exerciseDao = require("../../dao/exercise-dao.js");
const { addExerciseDetails } = require("./trainingHelper.js");

const schema = {
  type: "object",
  properties: {
    // month "YYYY-MM" or day "YYYY-MM-DD"
    date: { type: "string", pattern: "^\\d{4}-\\d{2}(-\\d{2})?$" },
  },
  required: [],
  additionalProperties: false,
};

async function ListAbl(req, res) {
  try {
    // get request query or body
    const dtoIn = Object.keys(req.query || {}).length
      ? { ...req.query }
      : req.body || {};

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

    // load trainings for the given month or day, sorted by date
    const trainingList = trainingDao.list(dtoIn);

    // load exercise details, count totalDuration and durationByType of each training
    const exerciseMap = exerciseDao.getExerciseMap();
    const itemList = trainingList.map((training) =>
      addExerciseDetails(training, exerciseMap)
    );
    const totalDuration = itemList.reduce(
      (sum, training) => sum + training.totalDuration,
      0
    );

    // return properly filled dtoOut
    const dtoOut = { itemList, total: itemList.length, totalDuration };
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

module.exports = ListAbl;
