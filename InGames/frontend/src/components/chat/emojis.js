export const CATEGORIES = [
  { id: "smileys", icon: "😀", label: "Smileys", emojis: "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👹 👺 🤡 💩 👻 💀 👽 👾 🤖" },
  { id: "gestures", icon: "👍", label: "Gestures", emojis: "👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💅 💪 🦾 🧠 👀 👅 👄" },
  { id: "hearts", icon: "❤️", label: "Hearts & symbols", emojis: "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💦 💨 🔥 ✨ ⭐ 🌟 ⚡ 🎉 🎊 🎈 ✅ ❌ ❓ ❗ 🔔 💤" },
  { id: "gaming", icon: "🎮", label: "Gaming", emojis: "🎮 🕹️ 👾 🎲 ♟️ 🎯 🏆 🥇 🥈 🥉 🏅 🎖️ ⚔️ 🛡️ 🏹 💣 🔫 🧩 🎰 🎧 🎤 🎸 🥁 🎹 🎬 📺 💻 🖥️ ⌨️ 🖱️ 📱 🔋 🔌 💡 🚀 🏎️ ⚽ 🏀 🏈 ⚾ 🎾 🏐 🏓 🥊" },
  { id: "animals", icon: "🐶", label: "Animals", emojis: "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐢 🐍 🦖 🐙 🦑 🦀 🐠 🐬 🐳 🦈" },
  { id: "food", icon: "🍕", label: "Food & drink", emojis: "🍎 🍌 🍇 🍓 🍉 🍑 🍍 🥭 🥝 🍅 🥑 🌶️ 🌽 🥕 🍞 🧀 🍳 🥓 🍔 🍟 🍕 🌭 🌮 🌯 🍣 🍜 🍝 🍩 🍪 🎂 🍰 🍫 🍿 ☕ 🍵 🥤 🍺 🍻 🥂 🍷" },
  { id: "world", icon: "🌍", label: "Nature & travel", emojis: "🌍 🌈 ☀️ 🌙 ☁️ ⛈️ ❄️ 🌊 🌋 🏝️ 🏔️ 🌲 🌴 🌸 🌻 🍀 ✈️ 🚗 🚲 🚂 ⛵ 🏠 🏰 🗼 💰 💎 🔑 🎁 📌 📷" },
].map((c) => ({ ...c, emojis: c.emojis.split(" ") }));
