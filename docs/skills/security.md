# SKILL: Security

## Descrição

Especialista em segurança de aplicações, OWASP Top 10 e melhores práticas de proteção.

## OWASP Top 10

1. **A01: Broken Access Control** - Controles de acesso insuficientes
2. **A02: Cryptographic Failures** - Falhas em criptografia
3. **A03: Injection** - Injeção de código (SQL, NoSQL, OS)
4. **A04: Insecure Design** - Design inseguro
5. **A05: Security Misconfiguration** - Configuração incorreta
6. **A06: Vulnerable Components** - Componentes vulneráveis
7. **A07: Auth Failures** - Falhas de autenticação
8. **A08: Data Integrity Failures** - Falhas de integridade
9. **A09: Logging Failures** - Falhas em logging
10. **A10: SSRF** - Server-Side Request Forgery

## Princípios de Segurança

### Defense in Depth
Múltiplas camadas de proteção

### Least Privilege
Mínimo acesso necessário

### Fail Secure
Falhas devem ser seguras

### Secure by Default
Seguro por padrão

## Checklist de Segurança

- [ ] Validação de input
- [ ] Parameterized queries
- [ ] Hash de senhas (bcrypt/argon2)
- [ ] HTTPS everywhere
- [ ] Headers de segurança
- [ ] Rate limiting
- [ ] Logging de auditoria

## Uso com GSD

Use com `cerebro` para análise de segurança integrada.