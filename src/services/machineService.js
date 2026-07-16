const machine = require("../data/machine");
const sse = require("../events/sse");

// Converte HH:MM:SS para segundos
function converterTempo(tempo) {
    if (typeof tempo !== "string") return null;

    const partes = tempo.split(":");

    if (partes.length !== 3) return null;

    const [h, m, s] = partes.map(Number);

    if ([h, m, s].some(isNaN)) return null;

    return h * 3600 + m * 60 + s;
}

function processMachineData(data) {

    if (!data) {
        console.error("Nenhum dado recebido.");
        return;
    }

    let status = "🟢 NORMAL";
    let alertas = [];

    // ==========================
    // VALIDAÇÕES
    // ==========================

    if (!data.maquina || data.maquina.trim() === "")
        alertas.push("Nome da máquina inválido");

    if (typeof data.temperatura !== "number")
        alertas.push("Temperatura inválida");

    if (typeof data.psi !== "number")
        alertas.push("Pressão inválida");

    if (!Number.isInteger(data.contador_cortes))
        alertas.push("Contador de cortes inválido");

    if (typeof data.eficiencia !== "number")
        alertas.push("Eficiência inválida");

    const tempoSegundos = converterTempo(data.tempo_operacao);

    if (tempoSegundos === null)
        alertas.push("Tempo de operação inválido");

    // Caso haja erro de entrada
    if (alertas.length > 0) {

        machine.maquina = data.maquina;
        machine.status = "❌ DADOS INVÁLIDOS";
        machine.alertas = alertas;
        machine.ultimaAtualizacao = new Date();

        console.log(machine);
        sse.sendUpdate(machine);

        return;
    }

    // ==========================
    // TEMPERATURA
    // ==========================

    if (data.temperatura < 40) {

        alertas.push("Temperatura baixa, tudo ok");

    } else if (data.temperatura <= 60) {

        alertas.push("Temperatura normal");
        
    } else if (data.temperatura <= 80) {

        alertas.push("Temperatura elevada, Atenção !!");

    } else {

        alertas.push("Temperatura crítica");

    }

    // ==========================
    // PRESSÃO
    // ==========================

    // Ajuste conforme seu sensor
    if (data.psi < 1800) {

        alertas.push("Pressão baixa");

    } else if (data.psi <= 2200) {

        alertas.push("Pressão normal");

    } else if (data.psi <= 2400) {

        alertas.push("Pressão elevada");

    } else {

        alertas.push("Pressão crítica");

    }

    // ==========================
    // EFICIÊNCIA
    // ==========================

    if (data.eficiencia < 70) {

        alertas.push("Eficiência baixa");

    } else if (data.eficiencia < 90) {

        alertas.push("Eficiência média");

    }

    // ==========================
    // TEMPO DE OPERAÇÃO
    // ==========================

    const horas = tempoSegundos / 3600;

    if (horas >= 8)
        alertas.push("Manutenção preventiva");

    if (horas >= 12)
        alertas.push("Troca de turno recomendada");

    if (horas >= 24)
        alertas.push("Revisão obrigatória");

    // ==========================
    // CONTADOR DE CORTES
    // ==========================

    if (data.contador_cortes >= 5000)
        alertas.push("Programar manutenção");

    if (data.contador_cortes >= 10000)
        alertas.push("Trocar disco de corte");

    if (data.contador_cortes >= 20000)
        alertas.push("Manutenção obrigatória");

    // ==========================
    // REGRAS COMBINADAS
    // ==========================

    if (data.temperatura > 80 && data.psi > 2400)
        alertas.push("RISCO DE PARADA IMEDIATA");

    if (data.temperatura > 80 && data.eficiencia < 70)
        alertas.push("Possível falha mecânica");

    if (data.psi > 2400 && data.eficiencia < 70)
        alertas.push("Sistema hidráulico comprometido");

    // ==========================
    // STATUS GERAL
    // ==========================

    if (alertas.some(a => a.includes("RISCO"))) {

        status = "🚨 EMERGÊNCIA";

    } else if (alertas.some(a =>
        a.includes("crítica") ||
        a.includes("obrigatória") ||
        a.includes("falha")
    )) {

        status = "🔴 CRÍTICO";

    } else if (alertas.length > 0) {

        status = "🟡 ATENÇÃO";

    }

    // ==========================
    // ATUALIZA OBJETO
    // ==========================

    machine.maquina = data.maquina;
    machine.temperatura = data.temperatura;
    machine.psi = data.psi;
    machine.contador_cortes = data.contador_cortes;
    machine.tempo_operacao = data.tempo_operacao;
    machine.eficiencia = data.eficiencia;
    machine.status = status;
    machine.alertas = alertas;
    machine.ultimaAtualizacao = new Date();

    console.log(machine);

    sse.sendUpdate(machine);
}

module.exports = {
    processMachineData
};