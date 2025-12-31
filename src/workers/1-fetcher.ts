import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import { faker } from '@faker-js/faker';
import { PrismaClient } from '@prisma/client';
import { publisher } from '../config/redis';

const prisma = new PrismaClient();

export async function startFetcherWorker(requestId: string) {
  try {
    if (Math.random() < 0.3) {
      throw new Error('API Externa Indisponível (Simulação de Erro)');
    }

    console.log(`[Fetcher] Iniciando ID: ${requestId}`);
    
    
    await prisma.request.update({ where: { id: requestId }, data: { status: 'fetching' } });

   
    const dir = path.resolve(__dirname, '../../storage', requestId);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    
    const textContent = faker.lorem.paragraphs(3);
    fs.writeFileSync(path.join(dir, 'content.txt'), textContent);

   
    for (let i = 0; i < 10; i++) {
      const response = await axios.get('https://picsum.photos/200', { responseType: 'arraybuffer' });
      fs.writeFileSync(path.join(dir, `image_${i}.jpg`), response.data);
    }

    console.log(`[Fetcher] Finalizado. Publicando para gen_pdf.`);
    
    
    await prisma.request.update({ where: { id: requestId }, data: { status: 'gen_pdf' } });
    await publisher.publish('process:gen_pdf', requestId);

  } catch (error: any) {
   
    console.error(`[ERRO] Falha no Fetcher ID ${requestId}: ${error.message}`);
    

    await prisma.request.update({ where: { id: requestId }, data: { status: 'failed' } });
    
    await publisher.publish('process:failed', requestId);
  }
}