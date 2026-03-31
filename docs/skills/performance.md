# SKILL: Performance

## Descrição

Especialista em otimização de performance, profiling e tuning de aplicações.

## Áreas de Foco

### Frontend Performance
- **Core Web Vitals**: LCP, FID, CLS
- **Otimização de assets**: Compressão, lazy loading
- **Caching**: Service workers, CDN
- **Renderização**: Virtual DOM, code splitting

### Backend Performance
- **Database**: Indexação, query optimization
- **Caching**: Redis, Memcached
- **Async**: Filas, message brokers
- **Profiling**: Identificação de bottlenecks

## Métricas Importantes

| Métrica | Meta |
|---------|------|
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |
| TTFB | < 600ms |

## Técnicas de Otimização

### Database
- **Índices**: Crie índices para queries frequentes
- **N+1 Problem**: Use eager loading
- **Paginação**: Não carregue tudo de uma vez

### Cache
- **Cache hit ratio**: Mimimize cache misses
- **TTL apropriado**: Balance freshness vs performance
- **Invalidation**: Quando e como invalidar

## Ferramentas de Profiling

- **Chrome DevTools**: Performance, Lighthouse
- **New Relic/Datadog**: APM
- **k6/Artillery**: Load testing

## Uso com GSD

Combine com `/gsd-plan-phase` para otimização de performance.