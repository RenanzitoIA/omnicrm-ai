import { Router } from 'express';
import { z } from 'zod';
import { authenticateUser, refreshAccessToken } from '../lib/auth';
import { loginSchema, refreshTokenSchema } from '../lib/validators/auth';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    const tokens = await authenticateUser(data.email, data.password);
    
    if (!tokens) {
      res.status(401).json({ error: 'Credenciais inválidas' });
      return;
    }

    res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
      return;
    }
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const data = refreshTokenSchema.parse(req.body);
    const tokens = await refreshAccessToken(data.refreshToken);
    
    if (!tokens) {
      res.status(401).json({ error: 'Refresh token inválido ou expirado' });
      return;
    }

    res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
      return;
    }
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

router.post('/logout', (req, res) => {
  res.json({ message: 'Logout realizado com sucesso' });
});

export default router;