const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const exerciseFolderPath = path.join(__dirname, "storage", "exerciseList");

// Method to read an exercise from a file
function get(exerciseId) {
  try {
    const filePath = path.join(exerciseFolderPath, `${exerciseId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadExercise", message: error.message };
  }
}

// Method to write an exercise to a file
function create(exercise) {
  try {
    exercise.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(exerciseFolderPath, `${exercise.id}.json`);
    const fileData = JSON.stringify(exercise);
    fs.writeFileSync(filePath, fileData, "utf8");
    return exercise;
  } catch (error) {
    throw { code: "failedToCreateExercise", message: error.message };
  }
}

// Method to update an exercise in a file
function update(exercise) {
  try {
    const currentExercise = get(exercise.id);
    if (!currentExercise) return null;
    const newExercise = { ...currentExercise, ...exercise };
    const filePath = path.join(exerciseFolderPath, `${exercise.id}.json`);
    const fileData = JSON.stringify(newExercise);
    fs.writeFileSync(filePath, fileData, "utf8");
    return newExercise;
  } catch (error) {
    throw { code: "failedToUpdateExercise", message: error.message };
  }
}

// Method to remove an exercise file
function remove(exerciseId) {
  try {
    const filePath = path.join(exerciseFolderPath, `${exerciseId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveExercise", message: error.message };
  }
}

// Method to list exercises in a folder, optionally filtered by type and level, sorted by name
function list(filter = {}) {
  try {
    const files = fs
      .readdirSync(exerciseFolderPath)
      .filter((file) => file.endsWith(".json"));
    let exerciseList = files.map((file) => {
      const fileData = fs.readFileSync(
        path.join(exerciseFolderPath, file),
        "utf8"
      );
      return JSON.parse(fileData);
    });
    if (filter.type) {
      exerciseList = exerciseList.filter((item) => item.type === filter.type);
    }
    if (filter.level) {
      exerciseList = exerciseList.filter((item) => item.level === filter.level);
    }
    exerciseList.sort((a, b) => a.name.localeCompare(b.name));
    return exerciseList;
  } catch (error) {
    throw { code: "failedToListExercises", message: error.message };
  }
}

// Method to find an exercise by name (case-insensitive), used to check duplicates
function getByName(name) {
  const exerciseList = list();
  return (
    exerciseList.find(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    ) || null
  );
}

// get exerciseMap { [id]: exercise } of all available exercises
function getExerciseMap() {
  const exerciseMap = {};
  const exerciseList = list();
  exerciseList.forEach((exercise) => {
    exerciseMap[exercise.id] = exercise;
  });
  return exerciseMap;
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  getByName,
  getExerciseMap,
};
