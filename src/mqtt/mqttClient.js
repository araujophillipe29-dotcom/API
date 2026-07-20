const mqtt = require("mqtt");

const machineService = require("../services/machineService");


const client = mqtt.connect(
    "mqtt://broker.hivemq.com:1883"
);



client.on("connect",()=>{


    console.log(
        "Conectado ao Broker MQTT"
    );


    client.subscribe(
        "senai/seccionadora/telemetria3"
    );


});



client.on("message",(topic,message)=>{


    const data = JSON.parse(
        message.toString()
    );


    console.log(
        "Mensagem MQTT recebida:",
        data
    );


    machineService.processMachineData(data);



});
