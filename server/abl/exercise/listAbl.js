const Ajv = require("ajv");
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn

const exerciseDao = require("../../dao/exercise-dao.js");

const schema = {
  type: "object",
  properties: {
    type: {
      type: "string",
      enum: ["footwork", "attack", "defence", "technique", "fitness"],
    },
    level: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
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

    // load exercises filtered by type and level, sorted by name
    const exerciseList = exerciseDao.list(dtoIn);

    // return properly filled dtoOut
    const dtoOut = { itemList: exerciseList, total: exerciseList.length };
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
