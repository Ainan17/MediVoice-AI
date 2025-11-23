# CLAUDE.md - AI Assistant Guide for MediVoice-AI

## Project Overview

**MediVoice-AI** is a medical voice AI application designed to process, analyze, and interact with medical data through voice interfaces. This project combines healthcare domain knowledge with advanced speech processing and AI technologies.

### Project Status
- **Current State**: Fresh repository, initial setup phase
- **Repository**: Ainan17/MediVoice-AI
- **Branch Strategy**: Feature branches prefixed with `claude/`

## Repository Structure

This repository is currently in its initial setup phase. The expected structure will follow these conventions:

```
MediVoice-AI/
├── src/                    # Source code
│   ├── api/               # API endpoints and routes
│   ├── models/            # AI/ML models and schemas
│   ├── services/          # Business logic and services
│   ├── utils/             # Utility functions and helpers
│   └── config/            # Configuration files
├── tests/                 # Test files
│   ├── unit/             # Unit tests
│   ├── integration/      # Integration tests
│   └── e2e/              # End-to-end tests
├── docs/                  # Documentation
├── scripts/               # Build and deployment scripts
├── data/                  # Data files (sample data, not production data)
└── config/                # Environment-specific configurations
```

## Technology Stack

### Expected Technologies (To Be Confirmed)
Based on the project name and domain, the stack may include:

- **Backend**: Python (Flask/FastAPI) or Node.js (Express)
- **AI/ML**: TensorFlow, PyTorch, or Hugging Face Transformers
- **Speech Processing**: Whisper, SpeechRecognition, or similar
- **Database**: PostgreSQL, MongoDB, or similar
- **APIs**: RESTful or GraphQL
- **Deployment**: Docker, Kubernetes (potential)

## Development Workflows

### Git Workflow

1. **Branch Naming Convention**:
   - Feature branches: `feature/<description>`
   - Bug fixes: `bugfix/<description>`
   - AI assistant work: `claude/<session-id>`
   - Hotfixes: `hotfix/<description>`

2. **Commit Messages**:
   - Use clear, descriptive commit messages
   - Format: `<type>: <subject>` (e.g., `feat: add voice recognition endpoint`)
   - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

3. **Pull Request Process**:
   - Create PR with descriptive title and summary
   - Include test plan and what was changed
   - Reference any related issues
   - Ensure all tests pass before requesting review

### Testing Strategy

- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test interactions between components
- **E2E Tests**: Test complete user workflows
- **Coverage Target**: Aim for >80% code coverage
- **Test Before Commit**: Always run tests before committing

### Code Quality Standards

1. **Code Style**:
   - Follow language-specific style guides (PEP 8 for Python, ESLint for JavaScript)
   - Use consistent formatting (automate with Prettier/Black)
   - Write self-documenting code with clear variable names

2. **Documentation**:
   - Add docstrings/JSDoc for all public functions
   - Keep README.md updated with setup instructions
   - Document complex algorithms and business logic
   - Maintain API documentation (OpenAPI/Swagger)

3. **Security Considerations**:
   - **CRITICAL**: Never commit sensitive data (API keys, credentials, PHI)
   - Validate all user inputs (prevent injection attacks)
   - Implement proper authentication and authorization
   - Follow HIPAA compliance guidelines for medical data
   - Use environment variables for configuration
   - Sanitize outputs to prevent XSS attacks

## AI Assistant Guidelines

### When Working on This Project

1. **Read Before Modifying**:
   - Always read files before suggesting changes
   - Understand the existing architecture before proposing modifications
   - Check for related code that might be affected

2. **Medical Domain Awareness**:
   - Be cautious with medical terminology and accuracy
   - Ensure compliance with healthcare regulations (HIPAA, GDPR)
   - Never compromise on data privacy or security
   - Validate medical logic with appropriate sources

3. **Code Changes**:
   - Make minimal, focused changes
   - Avoid over-engineering solutions
   - Don't add unnecessary features or refactoring
   - Preserve existing code style and conventions
   - Test changes thoroughly

4. **Voice/Speech Processing Considerations**:
   - Handle various accents and speech patterns
   - Implement proper error handling for recognition failures
   - Consider audio quality and noise reduction
   - Ensure low latency for real-time interactions
   - Support multiple languages if applicable

5. **AI/ML Model Management**:
   - Document model versions and parameters
   - Track training data sources and preprocessing steps
   - Implement proper model versioning
   - Monitor model performance and drift
   - Include model evaluation metrics

### File Organization

- Keep related code together
- Separate concerns (API, business logic, data access)
- Use meaningful directory names
- Avoid deeply nested structures (max 3-4 levels)

### Dependencies

- Document all dependencies in appropriate files (requirements.txt, package.json)
- Pin versions for production dependencies
- Keep dependencies up to date (security patches)
- Minimize dependency bloat

### Error Handling

- Use try-catch blocks appropriately
- Log errors with sufficient context
- Return meaningful error messages to users
- Don't expose sensitive information in errors
- Implement proper error recovery mechanisms

### Performance Considerations

- Optimize for voice processing latency
- Implement caching where appropriate
- Use async/await for I/O operations
- Monitor and profile performance bottlenecks
- Consider rate limiting for API endpoints

## Common Tasks

### Setting Up Development Environment

```bash
# Clone the repository
git clone <repository-url>
cd MediVoice-AI

# Install dependencies
# (Add specific commands once stack is determined)

# Set up environment variables
cp .env.example .env
# Edit .env with appropriate values

# Run tests
# (Add test command)

# Start development server
# (Add dev server command)
```

### Adding a New Feature

1. Create a feature branch from main
2. Implement the feature with tests
3. Update documentation
4. Run all tests
5. Commit with descriptive message
6. Push and create pull request

### Debugging

- Use logging extensively (but don't log sensitive data)
- Implement proper log levels (DEBUG, INFO, WARNING, ERROR)
- Use debugger tools appropriate to the stack
- Write reproduction tests for bugs

## Healthcare Compliance

### HIPAA Compliance Checklist

- [ ] Encrypt PHI (Protected Health Information) in transit and at rest
- [ ] Implement access controls and audit logging
- [ ] Ensure secure authentication mechanisms
- [ ] Maintain data integrity and availability
- [ ] Implement proper data retention and disposal
- [ ] Regular security assessments
- [ ] Business Associate Agreements (BAAs) in place

### Data Privacy

- Minimize data collection (only what's necessary)
- Implement data anonymization where possible
- Provide clear privacy policies
- Enable user data export/deletion (GDPR compliance)
- Obtain proper consents for data processing

## Resources

### Documentation

- [Project Wiki](#) (to be created)
- [API Documentation](#) (to be created)
- [Architecture Decision Records](#) (to be created)

### External Resources

- HIPAA Guidelines: https://www.hhs.gov/hipaa/
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Medical AI Best Practices: Ensure FDA/CE compliance for medical devices

## Questions and Support

For questions about:
- **Architecture**: Review architecture decision records or ask the team
- **Medical Domain**: Consult with medical experts or domain specialists
- **Security**: Escalate to security team for sensitive matters
- **Compliance**: Consult with legal/compliance team

## Changelog

### 2025-11-23
- Initial CLAUDE.md created for repository setup
- Established project structure and conventions
- Defined AI assistant guidelines

---

**Note**: This document should be updated as the project evolves. AI assistants should read this file before making significant changes to understand current project state and conventions.
