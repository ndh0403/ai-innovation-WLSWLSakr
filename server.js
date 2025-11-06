const express = require('express');
const http = require('http');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const cors = require('cors');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*', // 러버블 또는 브라우저에서 허용
  }
});

app.use(cors());
app.use(express.json());

let sensorData = {
  temperature: 0,
  ph: 0,
  salinity: 0,
  status: "off"
};

// 시리얼 포트 설정 (COM 번호 확인)
const port = new SerialPort({
  path: "COM4",
  baudRate: 9600
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

parser.on('data', (line) => {
  line = line.trim();
  try {
    const data = JSON.parse(line);
    sensorData = data;
    console.log("Received:", data);

    // WebSocket으로 실시간 전송
    io.emit('sensorData', sensorData);

  } catch (e) {
    console.log("Invalid data:", line);
  }
});

// 기존 HTTP GET 방식 유지 (필요시)
app.get('/data', (req, res) => {
  res.json(sensorData);
});

// WebSocket 연결 확인
io.on('connection', (socket) => {
  console.log('Client connected');
  // 연결 즉시 현재 데이터 보내기
  socket.emit('sensorData', sensorData);
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
