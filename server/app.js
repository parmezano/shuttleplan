const express = require("express");
const app = express();
const port = 8888;

const exerciseController = require("./controller/exercise");
const trainingController = require("./controller/training");

app.use(express.json()); // support for application/json
app.use(express.urlencoded({ extended: true })); // support for application/x-www-form-urlencoded

app.get("/", (req, res) => {
  res.send("ShuttlePlan server is running");
});

app.use("/exercise", exerciseController);
app.use("/training", trainingController);

app.listen(port, () => {
  console.log(`ShuttlePlan server listening on port ${port}`);
});
