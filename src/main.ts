import { app } from './api';
import { connectRedis, subscriber } from './config/redis';
import { startFetcherWorker } from './workers/1-fetcher';
import { startPdfWorker } from './workers/2-pdf';
import { startEmailWorker } from './workers/3-email';
import { startDlqWorker } from './workers/dlq'; 

async function bootstrap() {
  try {
    console.log("Conectando ao Redis...");
    await connectRedis();


    await subscriber.subscribe('process:fetching', (id) => startFetcherWorker(id));
    await subscriber.subscribe('process:gen_pdf', (id) => startPdfWorker(id));
    await subscriber.subscribe('process:sending', (id) => startEmailWorker(id));

    await subscriber.subscribe('process:failed', (id) => startDlqWorker(id));

    console.log("✅ Sistema rodando! Workers escutando...");

    app.listen(3000, () => {
      console.log('Server running on http://localhost:3000');
    });
  } catch (error) {
    console.error("❌ Erro fatal ao iniciar:", error);
  }
}

bootstrap();