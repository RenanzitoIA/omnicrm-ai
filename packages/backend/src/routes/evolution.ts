import { Router } from 'express';
import { evolutionService } from '../lib/evolution';

export const evolutionRouter = Router();

evolutionRouter.get('/config', async (req, res) => {
  res.json({
    configured: !!process.env.EVOLUTION_API_KEY,
    apiUrl: process.env.EVOLUTION_API_URL || 'http://localhost:8080',
    hasKey: !!process.env.EVOLUTION_API_KEY
  });
});

evolutionRouter.get('/testar-conexao', async (req, res) => {
  try {
    const result = await evolutionService.testarConexao();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: String(error), hint: 'Verifique se o Evolution API está rodando e a API Key está correta' });
  }
});

evolutionRouter.get('/instancias', async (req, res) => {
  try {
    const instancias = await evolutionService.buscarInstancias();
    res.json(instancias);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.post('/criar', async (req, res) => {
  try {
    const { instanceName } = req.body;
    if (!instanceName) {
      return res.status(400).json({ error: 'instanceName é obrigatório' });
    }
    
    const instancia = await evolutionService.criarInstancia(instanceName);
    res.json(instancia);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.get('/conectar/:instanceName', async (req, res) => {
  try {
    const { instanceName } = req.params;
    const { qrCode, qrCodeBase64 } = await evolutionService.conectarInstancia(instanceName);
    res.json({ qrCode, qrCodeBase64, instanceName });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.get('/status/:instanceName', async (req, res) => {
  try {
    const { instanceName } = req.params;
    const status = await evolutionService.buscarStatusInstancia(instanceName);
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.post('/enviar', async (req, res) => {
  try {
    const { instanceName, numero, mensagem, botoes } = req.body;
    
    if (!instanceName || !numero || !mensagem) {
      return res.status(400).json({ error: 'instanceName, numero e mensagem são obrigatórios' });
    }

    let resultado;
    if (botoes && botoes.length > 0) {
      resultado = await evolutionService.enviarMensagemComBotao(instanceName, numero, mensagem, botoes);
    } else {
      resultado = await evolutionService.enviarMensagem(instanceName, numero, mensagem);
    }

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.post('/imagem', async (req, res) => {
  try {
    const { instanceName, numero, imagemUrl, legenda } = req.body;
    
    const resultado = await evolutionService.enviarImagem(instanceName, numero, imagemUrl, legenda);
    res.json(resultado);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.delete('/instancia/:instanceName', async (req, res) => {
  try {
    const { instanceName } = req.params;
    await evolutionService.desconectarInstancia(instanceName);
    await evolutionService.deletarInstancia(instanceName);
    res.json({ success: true, message: 'Instância removida' });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

evolutionRouter.post('/webhook/:instanceName', async (req, res) => {
  try {
    const { instanceName } = req.params;
    await evolutionService.processarWebhook(instanceName, req.body);
    res.status(200).send('OK');
  } catch (error) {
    console.error('[Evolution Webhook Error]:', error);
    res.status(500).send('Erro processando webhook');
  }
});