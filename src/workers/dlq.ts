export async function startDlqWorker(requestId: string) {
    console.log(`[DLQ] 🚨 CRITICO: O pedido ${requestId} falhou. Verificação manual necessária!`);
}