const express = require("express");
const cors = require("cors");


// inicia MQTT
require("./src/mqtt/mqttClient");


const controller = require("./src/controllers/machineController");


const app = express();


app.use(cors());

app.use(express.json());



// API normal
app.get("/status",controller.status);
// Tempo real SSE
app.get("/stream",controller.stream);



app.listen(3000,()=>{

    console.log(
        "Servidor rodando na porta 3000"
    );

});