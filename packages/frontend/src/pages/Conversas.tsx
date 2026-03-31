import { useState, useEffect } from 'react';
import { MessageSquare, Send, Phone, Mail, MoreVertical } from 'lucide-react';

interface Conversation {
  id: string;
  canal: string;
  status: string;
  lead: { nome: string | null; empresa: string | null } | null;
  mensagens: { conteudo: string; direcao: string; createdAt: string }[];
}

export function Conversas() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/conversations')
      .then(res => res.json())
      .then(data => {
        setConversations(data);
        if (data.length > 0) setSelected(data[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  async function sendMessage() {
    if (!selected || !message.trim()) return;

    await fetch(`/api/conversations/${selected.id}/mensagens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tipo: 'texto',
        conteudo: message,
        direcao: 'outbound',
        agente: 'sistema'
      })
    });

    setMessage('');
    
    const res = await fetch('/api/conversations');
    const data = await res.json();
    setConversations(data);
    setSelected(data.find((c: Conversation) => c.id === selected.id) || null);
  }

  function getCanalIcon(canal: string) {
    switch (canal) {
      case 'whatsapp': return '💬';
      case 'instagram': return '📸';
      case 'facebook': return '📘';
      case 'email': return '📧';
      default: return '💭';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      <div className="w-80 card flex flex-col">
        <h3 className="text-lg font-semibold mb-4">Conversas</h3>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelected(conv)}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selected?.id === conv.id 
                  ? 'bg-primary/20 border border-primary' 
                  : 'hover:bg-surface-light'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{getCanalIcon(conv.canal)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{conv.lead?.nome || 'Sem nome'}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {conv.mensagens?.[0]?.conteudo || 'Sem mensagens'}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500 capitalize">{conv.canal}</span>
                <span className={`w-2 h-2 rounded-full ${conv.status === 'ativa' ? 'bg-green-500' : 'bg-gray-500'}`}></span>
              </div>
            </button>
          ))}

          {conversations.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma conversa ainda</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 card flex flex-col">
        {selected ? (
          <>
            <div className="flex items-center justify-between p-4 border-b border-surface-light">
              <div className="flex items-center gap-3">
                <span className="text-xl">{getCanalIcon(selected.canal)}</span>
                <div>
                  <p className="font-medium">{selected.lead?.nome || 'Sem nome'}</p>
                  <p className="text-xs text-gray-400">{selected.lead?.empresa || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-surface-light rounded-lg">
                  <Phone className="w-4 h-4 text-gray-400" />
                </button>
                <button className="p-2 hover:bg-surface-light rounded-lg">
                  <Mail className="w-4 h-4 text-gray-400" />
                </button>
                <button className="p-2 hover:bg-surface-light rounded-lg">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {selected.mensagens?.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.direcao === 'inbound' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      msg.direcao === 'inbound' 
                        ? 'bg-surface-light' 
                        : 'bg-primary text-white'
                    }`}
                  >
                    <p className="text-sm">{msg.conteudo}</p>
                    <p className="text-xs opacity-50 mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-surface-light">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Digite sua mensagem..."
                  className="input flex-1"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage} className="btn btn-primary">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Selecione uma conversa para iniciar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}