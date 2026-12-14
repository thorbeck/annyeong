# Annyeong - 안녕

**Meet people. Share yourself.**

Annyeong (*안녕*, Korean for hello and goodbye) is a tiny, offline-first progressive web app for sharing personal contact information and social profiles.

Instead of navigating through different apps to find usernames, profile links and QR codes, Annyeong provides a single, accessible place to share them.

Anyone can install and configure their own instance without creating an account.

## Philosophy

Annyeong is a utility, not a social network.

It exists to reduce the friction of connecting with people in the real world, without introducing another platform that people need to join.

### Core principles

- **Local-first.** User data belongs on the user's device.
- **Offline-first.** Core functionality should work without an internet connection.
- **Accountless.** No registration, authentication or user database.
- **Platform-independent.** Sharing should not depend on a particular device or social network.
- **Zero friction.** Sharing contact information should require as few interactions as possible.
- **Recipient-friendly.** Recipients should never need to install Annyeong to receive contact information.
- **Privacy by design.** No tracking, analytics, telemetry or unnecessary network requests.
- **Minimal by default.** Every feature should justify its existence.

## Features

### MVP

- Installable progressive web app.
- Instagram profile configuration.
- Username and profile URL normalization.
- Incoming profile sharing on supported devices.
- Local profile persistence.
- Client-side QR code generation.
- Offline access.
- Manual input as a universal fallback.

### Planned

- Additional social platforms.
- Multiple contact methods.
- Shareable contact cards.
- Self-contained profile URLs.
- vCard generation and export.
- Local data import and export.
- Native outbound sharing.

## Planned platform support

| Platform | Contact information |
| --- | --- |
| Instagram | Username or profile URL |
| Snapchat | Username or profile URL |
| KakaoTalk | KakaoTalk ID or shared profile URL |
| GitHub | Username or profile URL |
| Telegram | Username or profile URL |
| TikTok | Username or profile URL |
| WhatsApp | International phone number |
| Custom | User-defined URL |

Platform integrations should use public profile identifiers and URLs rather than authenticated APIs.

Not every platform provides a public profile URL. Support platform-specific identifiers and sharing mechanisms where appropriate.

## Technical principles

### Web standards first

Prefer established web standards and native browser capabilities.

- Semantic HTML.
- Modern CSS.
- Strict TypeScript.
- ES modules.
- Native DOM APIs.
- Web App Manifest.
- Service Worker API.
- Cache API.
- Web Storage API.
- Web Share API.
- Web Share Target API.
- Clipboard API.
- URL and History APIs.

Use progressive enhancement to accommodate differences in browser and operating system support.

Core functionality must not depend on optional browser APIs.

### Simplicity over abstraction

Use the simplest solution that satisfies the current requirements.

- Avoid frameworks unless a demonstrated requirement justifies one.
- Avoid premature abstraction.
- Avoid speculative features and infrastructure.
- Prefer composition over inheritance.
- Prefer small, focused functions and modules.
- Introduce shared abstractions when concrete duplication or complexity warrants them.
- Keep application state explicit and understandable.

Do not build an extensibility system before there is something to extend.

### Storage

Use localStorage for small, persistent profile data.

IndexedDB is unnecessary for the expected volume and complexity of contact information.

- Namespace storage keys to avoid collisions with other applications on the same origin.
- Use a small, versioned data structure.
- Validate persisted data when reading it.
- Handle missing, malformed and unavailable storage gracefully.
- Introduce migrations when the data format changes.
- Treat browser storage as best-effort persistence rather than a guaranteed backup.

Use the Cache API for application resources.

Only reconsider IndexedDB if future requirements demonstrate a genuine need for structured queries, large datasets, binary storage or transactional persistence.

### Offline functionality

The application must remain useful without connectivity after its initial successful load.

Cache all resources required for core functionality.

- Generate QR codes locally.
- Read and modify profile data locally.
- Bundle essential assets locally.
- Avoid remote fonts, CDN-hosted scripts and externally hosted icons.
- Version application caches.
- Remove obsolete application caches without affecting other applications on the same origin.
- Handle application updates predictably.

External social profiles may require an internet connection. This is outside Annyeong's control.

### Dependencies

Dependencies are a cost, not a default.

Before introducing a dependency, consider:

- Whether a native browser API already solves the problem.
- Implementation and maintenance complexity.
- Bundle size.
- Security and maintenance status.
- Accessibility.
- Runtime versus development-only requirements.

A focused dependency is preferable to an unreliable custom implementation of a complex standard, such as QR code encoding.

Avoid implementing functionality from scratch purely to achieve zero dependencies.

### Privacy and security

- Do not transmit profile data to external services without an explicit user action.
- Do not include analytics, tracking or advertising.
- Treat shared, imported and persisted content as untrusted input.
- Validate and normalize URLs before using them.
- Allow only appropriate URL schemes.
- Render user-provided content safely.
- Require confirmation before replacing existing profile information.
- Never store credentials, authentication tokens or secrets.

Local storage is not encrypted storage.

Information explicitly shared through QR codes, contact files or URLs should be considered disclosed to the recipient.

### Sharing

Prefer established and interoperable formats.

- Direct profile URLs for individual social platforms.
- QR codes for in-person sharing.
- vCard for contact exchange.
- Native sharing mechanisms where supported.
- Clipboard operations as a fallback.

Recipients should be able to access shared information without installing the application.

Future combined contact cards may encode profile information in URL fragments, eliminating the need for a server-side profile database.

### Accessibility and design

The interface should be functional, recognizable and unobtrusive.

- Mobile-first responsive layouts.
- Semantic controls and accessible labels.
- Keyboard navigation and visible focus indicators.
- Sufficient color contrast and touch target sizes.
- Respect system color scheme and reduced motion preferences.
- Clear validation, errors and interaction feedback.
- Consistent and recognizable platform icons.
- High-contrast, reliably scannable QR codes.

Prioritize sharing over configuration.

Avoid unnecessary navigation, visual clutter and interaction steps.

### Hosting and deployment

Annyeong must remain compatible with static hosting, including GitHub Pages.

- No server-side runtime.
- No database.
- No environment-specific backend services.
- No required API keys.
- Support deployment under a repository-relative base path.
- Scope the service worker to the application.
- Use a reproducible production build.

The application should be portable between static hosting providers.

### Developer experience

- Prefer explicit, descriptive naming.
- Keep TypeScript strict.
- Avoid unnecessary build tooling.
- Use consistent formatting.
- Document decisions rather than obvious implementation details.
- Test meaningful behavior, especially parsing, validation and data transformations.
- Keep features independently testable where practical.
- Verify type checking, tests and production builds before completing changes.

## Browser compatibility

Annyeong uses progressive enhancement.

| Capability | Fallback |
| --- | --- |
| PWA installation | Regular browser usage |
| Incoming native sharing | Paste or enter profile information |
| Clipboard access | Manual input or selection |
| Native outbound sharing | Copy link or display QR code |
| Persistent storage | Session-only usage with an explicit warning |
| Service worker | Online usage |

Browser-specific capabilities must enhance the experience rather than determine whether the application is usable.

## Development

Install dependencies and start the local Vite server:

```sh
npm install
npm run dev
```

Run tests and create a production build:

```sh
npm test
npm run build
```

The production build uses relative asset paths. Deploy the contents of `dist/` to the GitHub Pages repository subpath or to another static host.

This repository includes a GitHub Actions workflow that builds and deploys to GitHub Pages on pushes to `main`.

## Non-goals

Annyeong is not intended to become:

- A social network.
- A contact management system.
- A CRM.
- A messaging application.
- A hosted profile service.
- A link-in-bio platform.
- A replacement for existing social applications.

The goal is to help people connect, then get out of the way.