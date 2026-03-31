# SKILL: Testing

## Descrição

Especialista em testes automatizados, TDD e estratégias de qualidade de software.

## Tipos de Testes

### Pirâmide de Testes
```
       /\
      /  \     E2E (poucos)
     /----\
    /      \  Integração (médio)
   /--------\
  /          \ Unitários (muitos)
 /------------\
```

## TDD (Test-Driven Development)

1. **Red**: Escreva um teste que falha
2. **Green**: Faça o teste passar
3. **Refactor**: Refatore o código

### Ciclo TDD
```javascript
test('deve calcular desconto de 10%', () => {
  expect(calcularDesconto(100, 10)).toBe(90);
});
```

## Frameworks Populares

| Linguagem | Framework |
|-----------|-----------|
| JavaScript | Jest, Vitest |
| Python | pytest |
| Java | JUnit |
| Go | testify |

## Boas Práticas

- **Nome descritivo**: O teste explica o comportamento
- **AAA Pattern**: Arrange, Act, Assert
- **Isolamento**: Cada teste é independente
- **Determinístico**: Mesmo resultado sempre
- **Cobertura**: Foque em código importante

## Uso com GSD

Use `/gsd-verify-work` para validação de testes.