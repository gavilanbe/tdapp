# 🧠 TDAPP — Asistente de Foco para TDAH

> Una PWA pensada para mentes con TDAH, con IA local y estética Windows 95.

## ✨ Características

- 🍅 **Temporizador Pomodoro** con duraciones personalizables.
- 🧹 **Brain Dump**: captura rápida de ideas para despejar la memoria de trabajo.
- 🪜 **Desglose de tareas** con IA, partiendo todo en pasos diminutos.
- 🎰 **Menú de dopamina**: actividades curadas para cuando te bloqueas.
- 📊 **Seguimiento del ánimo** con apoyo personalizado por IA.
- 🤖 **AI Buddy**: coach local que entiende el TDAH (vía Ollama, Phi-3 Mini).
- 🔁 **Rutinas** con progreso visual.
- 📴 **Offline-first**: funciona sin internet (salvo las funciones de IA).
- 🪟 Estética **Windows 95** con `98.css`.

## 🚀 Cómo ejecutar

```bash
npm install
npm run dev      # servidor de desarrollo (Vite) en http://localhost:5173
npm run build    # build de producción
npm run preview  # previsualizar build
```

### 🧩 IA local con Ollama

Tus datos nunca salen de tu máquina.

```bash
brew install ollama      # macOS
ollama serve
npm run setup:ollama     # crea el modelo tdapp-coach (Phi-3 Mini)
```

### 🐳 Docker

```bash
docker-compose up -d
docker-compose --profile setup up ollama-setup   # primera vez: descarga el modelo
```

## 🛠️ Tecnología

- ⚛️ React 19 + 🔷 TypeScript + ⚡ Vite
- 🪟 98.css (estética Windows 95)
- 🐻 Zustand (estado)
- 💾 IndexedDB (idb-keyval)
- 📱 PWA (vite-plugin-pwa + Workbox)
- 🤖 Ollama (IA local, Phi-3 Mini)
- 🐳 Docker + Nginx

## 📦 Proyecto personal

Proyecto personal hecho con cariño para la comunidad TDAH. Sin garantías ni soporte. ¡Espero que te sirva! 🚀
