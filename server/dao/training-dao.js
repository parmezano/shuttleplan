const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const trainingFolderPath = path.join(__dirname, "storage", "trainingList");

// Method to read a training from a file
function get(trainingId) {
  try {
    const filePath = path.join(trainingFolderPath, `${trainingId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToReadTraining", message: error.message };
  }
}

// Method to write a training to a file
function create(training) {
  try {
    training.id = crypto.randomBytes(16).toString("hex");
    const filePath = path.join(trainingFolderPath, `${training.id}.json`);
    const fileData = JSON.stringify(training);
    fs.writeFileSync(filePath, fileData, "utf8");
    return training;
  } catch (error) {
    throw { code: "failedToCreateTraining", message: error.message };
  }
}

// Method to update a training in a file
function update(training) {
  try {
    const currentTraining = get(training.id);
    if (!currentTraining) return null;
    const newTraining = { ...currentTraining, ...training };
    const filePath = path.join(trainingFolderPath, `${training.id}.json`);
    const fileData = JSON.stringify(newTraining);
    fs.writeFileSync(filePath, fileData, "utf8");
    return newTraining;
  } catch (error) {
    throw { code: "failedToUpdateTraining", message: error.message };
  }
}

// Method to remove a training file
function remove(trainingId) {
  try {
    const filePath = path.join(trainingFolderPath, `${trainingId}.json`);
    fs.unlinkSync(filePath);
    return {};
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw { code: "failedToRemoveTraining", message: error.message };
  }
}

// Method to list trainings in a folder, optionally for a month ("YYYY-MM") or a day ("YYYY-MM-DD"), sorted by date
function list(filter = {}) {
  try {
    const files = fs
      .readdirSync(trainingFolderPath)
      .filter((file) => file.endsWith(".json"));
    let trainingList = files.map((file) => {
      const fileData = fs.readFileSync(
        path.join(trainingFolderPath, file),
        "utf8"
      );
      return JSON.parse(fileData);
    });
    if (filter.date) {
      trainingList = trainingList.filter((item) =>
        item.date.startsWith(filter.date)
      );
    }
    trainingList.sort((a, b) => a.date.localeCompare(b.date));
    return trainingList;
  } catch (error) {
    throw { code: "failedToListTrainings", message: error.message };
  }
}

// Method to list trainings that include the given exercise
function listByExerciseId(exerciseId) {
  const trainingList = list();
  return trainingList.filter((item) => item.exerciseList.includes(exerciseId));
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
  listByExerciseId,
};
