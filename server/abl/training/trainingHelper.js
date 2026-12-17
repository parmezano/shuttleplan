// Returns the training with exercise details instead of exercise ids,
// its totalDuration and durationByType (minutes per exercise type)
function addExerciseDetails(training, exerciseMap) {
  const exerciseList = training.exerciseList
    .map((exerciseId) => exerciseMap[exerciseId])
    .filter(Boolean);

  let totalDuration = 0;
  const durationByType = {};
  exerciseList.forEach((exercise) => {
    totalDuration += exercise.duration;
    durationByType[exercise.type] =
      (durationByType[exercise.type] || 0) + exercise.duration;
  });

  return { ...training, exerciseList, totalDuration, durationByType };
}

module.exports = { addExerciseDetails };
