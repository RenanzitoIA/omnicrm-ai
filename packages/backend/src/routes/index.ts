import { Router } from 'express';
import { leadsRouter } from './leads';
import { tarefasRouter } from './tarefas';
import { campanhasRouter } from './campanhas';
import { agentesRouter } from './agentes';
import { agentesCRUDRouter } from './agentesCRUD';
import { conversationsRouter } from './conversations';
import { dashboardRouter } from './dashboard';
import { webhookRouter } from './webhook';
import { evolutionRouter } from './evolution';
import { relatoriosRouter } from './relatorios';
import { apifyRouter } from './apify';
import { authRouter } from './auth';
import { authenticate } from '../middleware/auth';

export const routes = Router();

routes.use('/auth', authRouter);
routes.use('/leads', authenticate, leadsRouter);
routes.use('/tarefas', authenticate, tarefasRouter);
routes.use('/campanhas', authenticate, campanhasRouter);
routes.use('/agentes', authenticate, agentesRouter);
routes.use('/agentes-admin', authenticate, agentesCRUDRouter);
routes.use('/conversations', authenticate, conversationsRouter);
routes.use('/dashboard', authenticate, dashboardRouter);
routes.use('/webhook', webhookRouter);
routes.use('/evolution', evolutionRouter);
routes.use('/relatorios', authenticate, relatoriosRouter);
routes.use('/apify', authenticate, apifyRouter);