import { Router } from 'express';
import { apifyService } from '../lib/apify';

export const apifyRouter = Router();

apifyRouter.post('/google-maps/buscar', async (req, res) => {
  const { 
    query, 
    location, 
    minReviews, 
    minRating, 
    hasWebsite, 
    hasInstagram, 
    hasWhatsapp,
    limit 
  } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query é obrigatório' });
  }

  try {
    const results = await apifyService.buscarGoogleMaps({
      query,
      location,
      minReviews,
      minRating,
      hasWebsite,
      hasInstagram,
      hasWhatsapp,
      limit: limit || 20
    });

    res.json({ total: results.length, businesses: results });
  } catch (error) {
    console.error('[ApifyRouter] Erro:', error);
    res.status(500).json({ error: String(error) });
  }
});

apifyRouter.post('/google-maps/importar', async (req, res) => {
  const { businesses, fonte } = req.body;

  if (!businesses || !Array.isArray(businesses)) {
    return res.status(400).json({ error: 'Businesses array é obrigatório' });
  }

  try {
    const importados = await apifyService.importarLeads(businesses, fonte);
    res.json({ message: `${importados} leads importados com sucesso`, importados });
  } catch (error) {
    console.error('[ApifyRouter] Erro ao importar:', error);
    res.status(500).json({ error: String(error) });
  }
});

apifyRouter.post('/segmento/importar', async (req, res) => {
  const { segmento, estados, filtros } = req.body;

  if (!segmento) {
    return res.status(400).json({ error: 'Segmento é obrigatório' });
  }

  if (!estados || !Array.isArray(estados)) {
    return res.status(400).json({ error: 'Estados é obrigatório (array)' });
  }

  try {
    const results = await apifyService.buscarPorSegmento(segmento, estados, filtros);
    const importados = await apifyService.importarLeads(results);
    
    res.json({ 
      message: `Encontrados ${results.length} negócios, ${importados} leads importados`,
      encontrados: results.length,
      importados 
    });
  } catch (error) {
    console.error('[ApifyRouter] Erro:', error);
    res.status(500).json({ error: String(error) });
  }
});

apifyRouter.get('/teste', async (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Apify service configured',
    apiKeyConfigured: !!process.env.APIFY_API_KEY
  });
});