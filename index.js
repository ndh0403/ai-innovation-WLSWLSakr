const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let sensorData = {
  temperature: null,
  ph: null,
  salinity: null,
  status: "off"
};

// 센서 데이터 받는 API
app.post("/data", (req, res) => {
  const { temperature, ph, salinity } = req.body;

  if (
    temperature !== null &&
    temperature !== undefined &&
    ph !== null &&
    ph !== undefined &&
    salinity !== null &&
    salinity !== undefined
  ) {
    sensorData = { temperature, ph, salinity, status: "on" };
  } else {
    sensorData.status = "off";
  }

  res.json({ message: "Data received" });
});

// 데이터 확인 API
app.get("/data", (req, res) => {
  res.json(sensorData);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
