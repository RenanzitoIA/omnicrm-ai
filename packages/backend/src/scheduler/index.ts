import { cerebro } from '../agents/base';

const INTERVALO_CICLO = 5 * 60 * 1000;

class Scheduler {
  private intervalo: NodeJS.Timeout | null = null;
  private ativo = false;

  start(): void {
    if (this.ativo) return;
    
    console.log('[Scheduler] Iniciando agendador de agentes...');
    this.ativo = true;
    
    this.intervalo = setInterval(async () => {
      await this.executarCiclo();
    }, INTERVALO_CICLO);

    this.executarCiclo();
  }

  stop(): void {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = null;
      this.ativo = false;
      console.log('[Scheduler] Agendador parado');
    }
  }

  private async executarCiclo(): Promise<void> {
    try {
      console.log(`[Scheduler] ${new Date().toISOString()} - Executando ciclo...`);
      
      await cerebro.rodarTodos();
      
      console.log('[Scheduler] Ciclo concluído');
    } catch (error) {
      console.error('[Scheduler] Erro no ciclo:', error);
    }
  }

  isAtivo(): boolean {
    return this.ativo;
  }
}

export const scheduler = new Scheduler();