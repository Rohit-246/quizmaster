# My Project

A modern web project built with **HTML**, **CSS**, and **JavaScript**.

---

## 📁 Folder Structure

```
Test/
├── index.html              ← Main HTML file
├── README.md               ← This file
└── src/
    ├── css/
    │   ├── reset.css       ← CSS reset & base styles
    │   └── style.css       ← Main stylesheet (design tokens, components)
    ├── js/
    │   ├── utils.js        ← Reusable utility functions
    │   └── main.js         ← Main JavaScript entry point
    └── assets/
        ├── images/         ← Image files
        └── fonts/          ← Custom font files
```

---

## 🚀 Getting Started

Just open `index.html` in your browser — no build step needed!

For a better dev experience with live reload, use [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) in VS Code.

---

## 🎨 Design System

All CSS custom properties (variables) are defined at the top of `style.css` under `:root`. Change them to instantly restyle the entire project.

| Token | Purpose |
|---|---|
| `--color-primary` | Brand / accent color |
| `--color-bg` | Page background |
| `--color-text` | Body text |
| `--space-*` | Spacing scale |
| `--font-size-*` | Typography scale |
| `--radius-*` | Border radius scale |

---

## 📦 Files

| File | Purpose |
|---|---|
| `index.html` | Page structure & content |
| `src/css/reset.css` | Normalizes browser defaults |
| `src/css/style.css` | All design & layout styles |
| `src/js/utils.js` | Helper functions (`$`, `$$`, `debounce`, etc.) |
| `src/js/main.js` | App logic, event listeners |
