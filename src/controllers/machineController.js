const machine = require("../data/machine");


function status(req,res){
    res.json(machine);
}

function stream(req,res){

    res.setHeader("Content-Type","text/event-stream");
    res.setHeader("Cache-Control","no-cache");
    res.setHeader("Connection","keep-alive");
    res.flushHeaders();

    const sse = require("../events/sse");

    sse.addClient(res);

    req.on(
        "close",
        ()=>{

            sse.removeClient(res);

        }
    );


}

module.exports = {
    status,
    stream
};