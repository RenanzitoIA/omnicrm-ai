import prisma from '../lib/prisma';

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080';
const EVOLUTION_API_KEY = process.env.Evolution_API_KEY || '';

interface InstanceResponse {
  instance: {
    instanceName: string;
    owner: string;
    status: string;
  };
}

interface SendMessageResponse {
  key: { id: string; remoteJid: string };
  message: { conversation: { text: { text: string } } };
  messageTimestamp: string;
}

export class EvolutionService {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = EVOLUTION_API_URL;
    this.apiKey = EVOLUTION_API_KEY;
  }

  private async request<T>(endpoint: string, method: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'apikey': this.apiKey
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`EvolutionAPI Error: ${response.status} - ${error}`);
    }

    return response.json() as Promise<T>;
  }

  async testarConexao(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<any>('/instance/fetchInstances', 'GET');
      return { success: true, message: 'Conexão com Evolution API OK' };
    } catch (error) {
      return { success: false, message: String(error) };
    }
  }

  async criarInstancia(instanceName: string): Promise<InstanceResponse> {
    return this.request<InstanceResponse>('/instance/create', 'POST', {
      instanceName,
      qrcode: true,
      integration: 'WHATSAPP-BAILEYS'
    });
  }

  async conectarInstancia(instanceName: string): Promise<{ qrCode: string; qrCodeBase64: string }> {
    const response = await this.request<any>(`/instance/connect/${instanceName}`, 'GET');
    return { 
      qrCode: response.qrCode?.code || response.qrCode,
      qrCodeBase64: response.qrCode?.base64 || ''
    };
  }

  async enviarMensagem(instanceName: string, numero: string, mensagem: string): Promise<SendMessageResponse> {
    const jid = `${numero}@s.whatsapp.net`;
    
    return this.request<SendMessageResponse>(`/message/sendText/${instanceName}`, 'POST', {
      number: numero,
      text: mensagem
    });
  }

  async enviarMensagemComBotao(instanceName: string, numero: string, mensagem: string, botoes: { text: string; id: string }[]): Promise<any> {
    return this.request(`/message/sendButtons/${instanceName}`, 'POST', {
      number: numero,
      message: mensagem,
      buttons: botoes.map(btn => ({
        buttonText: btn.text,
        buttonId: btn.id
      }))
    });
  }

  async enviarMensagemComLista(instanceName: string, numero: string, mensagem: string, secoes: { title: string; rows: { title: string; id: string }[] }[]): Promise<any> {
    return this.request(`/message/sendList/${instanceName}`, 'POST', {
      number: numero,
      message: mensagem,
      sections: secoes
    });
  }

  async enviarImagem(instanceName: string, numero: string, imagemUrl: string, legenda?: string): Promise<any> {
    return this.request(`/message/sendImage/${instanceName}`, 'POST', {
      number: numero,
      image: imagemUrl,
      caption: legenda
    });
  }

  async enviarAudio(instanceName: string, numero: string, audioUrl: string): Promise<any> {
    return this.request(`/message/sendAudio/${instanceName}`, 'POST', {
      number: numero,
      audio: audioUrl
    });
  }

  async buscarInstancias(): Promise<any[]> {
    const response = await this.request<any>('/instance/fetchInstances', 'GET');
    return response;
  }

  async buscarStatusInstancia(instanceName: string): Promise<{ status: string; qrCode?: string }> {
    const response = await this.request<any>(`/instance/connectionState/${instanceName}`, 'GET');
    return {
      status: response.state,
      qrCode: response.qrCode
    };
  }

  async desconectarInstancia(instanceName: string): Promise<void> {
    await this.request(`/instance/logout/${instanceName}`, 'DELETE');
  }

  async deletarInstancia(instanceName: string): Promise<void> {
    await this.request(`/instance/delete/${instanceName}`, 'DELETE');
  }

  async processarWebhook(instanceName: string, payload: any): Promise<void> {
    const messages = payload.messages || [];
    
    for (const msg of messages) {
      if (msg.key.fromMe) continue;
      
      const numero = msg.key.remoteJid?.split('@')[0];
      const texto = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
      const tipo = msg.message ? Object.keys(msg.message)[0] : 'text';

      if (!numero) continue;

      let lead = await prisma.lead.findFirst({
        where: { telefone: { contains: numero.slice(-9) } }
      });

      if (!lead) {
        lead = await prisma.lead.create({
          data: {
            telefone: numero,
            fonte: 'WHATSAPP',
            temperatura: 'FRIO',
            score: 0,
            status: 'NOVO'
          }
        });
      }

      const conversation = await prisma.conversation.findFirst({
        where: { canal: 'whatsapp', canalId: numero }
      });

      if (!conversation) {
        await prisma.conversation.create({
          data: {
            leadId: lead.id,
            canal: 'whatsapp',
            canalId: numero,
            status: 'ativa'
          }
        });
      }

      await prisma.interacao.create({
        data: {
          leadId: lead.id,
          canal: 'whatsapp',
          tipo: 'entrada',
          mensagem: texto || `[${tipo}]`,
          agente: 'sistema'
        }
      });

      console.log(`[EvolutionAPI] Mensagem de ${numero}: ${texto?.substring(0, 50) || tipo}`);
    }
  }
}

export const evolutionService = new EvolutionService();