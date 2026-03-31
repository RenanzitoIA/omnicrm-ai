# SKILL: Architecture

## Descrição

Especialista em design de sistemas, padrões arquiteturais e decisões técnicas de alto nível.

## Padrões Arquiteturais

| Padrão | Quando Usar |
|--------|-------------|
| Monolito | Projetos pequenos, equipes pequenas |
| Microsserviços | Escalabilidade, equipes grandes |
| Serverless | Cargas variáveis, menor custo |
| Event-Driven | Processamento assíncrono, desacoplamento |

## Princípios de Design

### YAGNI (You Aren't Gonna Need It)
Não construa funcionalidades "para caso futuro"

### KISS
Soluções simples são mais fáceis de manter

### Separation of Concerns
Divida responsabilidades em módulos distintos

### Loose Coupling
Módulos devem ser independentes

### High Cohesion
Elementos relacionados devem estar juntos

## Decisões Técnicas

- **Frontend**: SPA vs MPA, Framework choice
- **Backend**: REST vs GraphQL vs gRPC
- **Database**: SQL vs NoSQL vs NewSQL
- **Infraestrutura**: Cloud vs On-premise vs Hybrid

## Documentação Arquitetural

Mantenha um ADR (Architecture Decision Record) para decisões importantes.

## Uso com GSD

Use `/gsd-plan-phase` para planejamento arquitetural.