const Ajv = require("ajv");
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn

const exerciseDao = require("../../dao/exercise-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 32, maxLength: 32 },
  },
  required: ["id"],
  additionalProperties: false,
};

async function GetAbl(req, res) {
  try {
    // get request query or body
    const dtoIn = req.query?.id ? { ...req.query } : req.body || {};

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

    // read exercise by given id
    const exercise = exerciseDao.get(dtoIn.id);
    if (!exercise) {
      res.status(404).json({
        code: "exerciseNotFound",
        message: "Exercise does not exist.",
        id: dtoIn.id,
      });
      return;
    }

    // return properly filled dtoOut
    if (unsupportedKeyList.length) {
      exercise.warnings = [
        {
          code: "unsupportedKeys",
          message: "DtoIn contains unsupported keys.",
          unsupportedKeyList,
        },
      ];
    }
    res.json(exercise);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
}

module.exports = GetAbl;
