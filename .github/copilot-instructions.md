# GitHub Copilot Instructions

## Follow Cursor Rules

Please read and follow all guidelines, standards, and conventions defined in the `.cursor/.cursorrules` file located in the root of this repository. This ensures consistency between GitHub Copilot suggestions and the project's established coding standards.

## Key Points from Cursor Rules

- This is a monorepo with Go backend (`library-service`) and Vue.js frontend (`library-web`)
- Follow Go conventions for backend code (PascalCase exports, proper error handling, structured logging)
- Use TypeScript and Vue 3 Composition API for frontend code
- Write tests alongside code (TDD approach)
- Follow the specific workflow for adding features, fixing bugs, and refactoring
- Maintain OpenAPI specification compliance for API changes
- Use proper error handling and validation patterns
- Follow the established project structure and file organization

## Code Generation Guidelines

When generating code suggestions:

1. **Reference the full `.cursor/.cursorrules` file** for detailed standards
2. **Maintain consistency** with existing code patterns in the repository
3. **Include appropriate tests** when suggesting new functionality
4. **Follow the established architecture patterns** (hexagonal architecture for Go, component composition for Vue)
5. **Use the project's specific conventions** for naming, structure, and error handling

## Development Workflow Alignment

Ensure all suggestions align with the development workflow defined in the cursor rules:
- API-first development (update OpenAPI spec first)
- Test-driven development practices
- Proper error handling and logging
- Security and performance considerations
- Documentation updates when necessary

This file ensures GitHub Copilot follows the same high-quality standards established for the project in the cursor rules configuration.
