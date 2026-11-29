const mineflayer = require('mineflayer');
const express = require('express');
const config = require('./config.json');

const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot AFK Aktif!'));
app.listen(PORT, () => console.log(`Web server berjalan di port ${PORT}`));

const botArgs = {
  host: config.ip,
  port: config.port,
  username: config.username,
  version: config.version
};

function createBot() {
  const bot = mineflayer.createBot(botArgs);
  let afkInterval;

  bot.on('login', () => {
    console.log(`${config.username} berhasil masuk ke ${config.ip}:${config.port}`);
    if (config.autoLogin.enabled) {
      setTimeout(() => {
        bot.chat(`/register ${config.autoLogin.password} ${config.autoLogin.password}`);
        bot.chat(`/login ${config.autoLogin.password}`);
      }, 3000);
    }
  });

  bot.on('spawn', () => {
    afkInterval = setInterval(() => {
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
    }, config.antiAfkInterval);
  });

  bot.on('end', () => {
    clearInterval(afkInterval);
    console.log(`Terputus. Masuk kembali dalam ${config.reconnectDelay / 1000} detik...`);
    setTimeout(createBot, config.reconnectDelay);
  });

  bot.on('error', (err) => {
    console.log('Error:', err.message);
  });
}

createBot();
         
