# Contributing to Robotex

Thank you for your interest in contributing to Robotex! We welcome pull requests, bug reports, and feature requests.

## How to Contribute

1. **Fork the repository:** Click the "Fork" button at the top right of this page.
2. **Clone your fork:** `git clone https://github.com/YOUR_USERNAME/robotex.git`
3. **Create a branch:** `git checkout -b feature/your-feature-name`
4. **Make your changes:** Add your improvements or fixes.
5. **Test locally:** Ensure the CLI and Middleware functions still work.
6. **Commit and Push:** Push your changes to your fork.
7. **Submit a Pull Request:** Open a PR against our `main` branch.

## Philosophy

- **Zero Dependencies:** To keep this tool lightweight and secure, please do not add external NPM dependencies unless absolutely necessary.
- **Framework Agnostic:** Any new CLI features should strive to support multiple frontend frameworks (Next, Vite, Svelte, static HTML, etc.).

## Bug Reports

If you find a bug, please open an Issue with:
- The framework you are using (Next.js, GitHub Pages, etc.)
- The expected behavior
- The actual behavior