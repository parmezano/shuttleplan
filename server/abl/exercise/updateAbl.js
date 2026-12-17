const Ajv = require("ajv");
const ajv = new Ajv({ removeAdditional: true }); // unsupported keys are removed from dtoIn

const exerciseDao = require("../../dao/exercise-dao.js");

const schema = {
  type: "object",
  properties: {
    id: { type: "string", minLength: 32, maxLength: 32 },
    name: { type: "string", minLength: 1, maxLength: 100 },
    description: { type: "string", minLength: 1, maxLength: 2000 },
    type: {
      type: "string",
      enum: ["footwork", "attack", "defence", "technique", "fitness"],
    },
    level: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
    duration: { type: "integer", minimum: 1, maximum: 240 },
  },
  required: ["id"],
  additionalProperties: false,
};

async function UpdateAbl(req, res) {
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

    // if name is changed, check that no other exercise has the same name
    if (dtoIn.name) {
      const sameNameExercise = exerciseDao.getByName(dtoIn.name);
      if (sameNameExercise && sameNameExercise.id !== dtoIn.id) {
        res.status(400).json({
          code: "exerciseAlreadyExists",
          message: "Exercise with this name already exists.",
          name: dtoIn.name,
        });
        return;
      }
    }

    // update exercise in persistent storage
    const exercise = exerciseDao.update(dtoIn);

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

module.exports = UpdateAbl;
