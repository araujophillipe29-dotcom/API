const clients = [];


function addClient(res) {

    clients.push(res);

}


function removeClient(res) {

    const index = clients.indexOf(res);

    if(index !== -1){
        clients.splice(index,1);
    }

}


function sendUpdate(data){

    clients.forEach(client=>{

        client.write(
            `data: ${JSON.stringify(data)}\n\n`
        );

    });

}


module.exports = {
    addClient,
    removeClient,
    sendUpdate
};