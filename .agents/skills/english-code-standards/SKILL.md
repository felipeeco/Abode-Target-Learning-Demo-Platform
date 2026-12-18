---
name: english-code-standards
description: Enforce English in all application content. Use this skill before every coding or software task, including creating, editing, refactoring, reviewing, testing, or documenting code in any programming language. Apply it even when the user writes the request in Spanish.
---

# English Code Standards

The conversation with the user may remain in the user's language, but everything created or modified inside the application must be written in English.

## Always use English for

- Source code and code examples intended for the project
- Inline comments, block comments, and section headers
- Docstrings, JSDoc, annotations, and TODO or FIXME notes
- Variable, function, class, module, file, and folder names
- Tests, test names, fixtures, and descriptions
- README files, changelogs, architecture notes, and documentation
- Commit messages and pull request titles or descriptions
- Error messages, log messages, and console output
- UI labels, placeholders, validation messages, and other application text
- Configuration keys and database identifiers

## Existing code

- Preserve the existing structure, formatting, naming conventions, and organization.
- Translate Spanish comments or documentation when they are inside files being modified.
- Do not silently rename existing Spanish identifiers because that could break references.
- If an existing Spanish identifier should be renamed, explain the risk and update all references safely when the task authorizes it.
- Do not modify unrelated files merely to translate existing content.

## Pre-delivery verification

Before completing any programming task:

1. Review every created or modified file for Spanish comments, documentation, identifiers, messages, and UI text.
2. Translate any newly introduced Spanish content into English.
3. Search modified application files for accented Spanish characters such as `á`, `é`, `í`, `ó`, `ú`, `ñ`, `¿`, and `¡`.
4. Treat matches as warnings that require inspection, while preserving legitimate third-party content or user-provided data.
5. Confirm in the final response that all created or modified application content is in English.

The explanation given directly to the user may remain in Spanish. This exception applies only to the conversation, never to project deliverables.
