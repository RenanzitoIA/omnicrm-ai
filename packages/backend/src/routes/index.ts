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

export const routes = Router();

routes.use('/leads', leadsRouter);
routes.use('/tarefas', tarefasRouter);
routes.use('/campanhas', campanhasRouter);
routes.use('/agentes', agentesRouter);
routes.use('/agentes-admin', agentesCRUDRouter);
routes.use('/conversations', conversationsRouter);
routes.use('/dashboard', dashboardRouter);
routes.use('/webhook', webhookRouter);
routes.use('/evolution', evolutionRouter);
routes.use('/relatorios', relatoriosRouter);
routes.use('/apify', apifyRouter);