import { Server, Socket } from 'socket.io';

export function handleConnection(socket: Socket, io: Server) {
  console.log(`[WebSocket] Cliente conectado: ${socket.id}`);

  socket.on('join-room', (room: string) => {
    socket.join(room);
    console.log(`[WebSocket] ${socket.id} entrou na sala ${room}`);
  });

  socket.on('lead-update', async (data: { leadId: string; updates: any }) => {
    io.to('leads').emit('lead-updated', data);
  });

  socket.on('message', async (data: { conversationId: string; message: any }) => {
    io.to(`conversation-${data.conversationId}`).emit('new-message', data.message);
  });

  socket.on('agente-action', async (data: { agente: string; action: string; payload: any }) => {
    console.log(`[WebSocket] Ação de agente: ${data.agente} - ${data.action}`);
    io.emit('agente-status', { agente: data.agente, action: data.action, timestamp: new Date() });
  });

  socket.on('disconnect', () => {
    console.log(`[WebSocket] Cliente desconectado: ${socket.id}`);
  });
}