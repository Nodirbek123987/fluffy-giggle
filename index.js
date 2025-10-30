const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

// === Настройки ===
const TELEGRAM_TOKEN = '8430646518:AAEeVs1HxFGSf12PJoCamol5wRTBa9TvHL4';
const WEATHER_API_KEY = 'f958eb5080ef6db6d1eaa784fad81e6e';

// === Создание бота ===
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

console.log('🚀 Запуск Telegram-бота...');

bot.on('polling_error', (err) => {
  console.error('❌ Ошибка подключения к Telegram:', err.message);
});

bot.on('webhook_error', (err) => {
  console.error('❌ Ошибка вебхука:', err.message);
});

console.log('✅ Бот успешно активирован и слушает сообщения!');

// === Команда /start ===
bot.onText(/\/start/, (msg) => {
  console.log(`👤 Новый пользователь: ${msg.from.first_name || 'Без имени'} (${msg.chat.id})`);

  const options = {
    reply_markup: {
      keyboard: [
        ['🌆 Ташкент', '🌇 Самарканд'],
        ['🏙 Бухара', '🌤 Нукус'],
        ['❄️ Андижан', '☀️ Наманган'],
      ],
      resize_keyboard: true,
      one_time_keyboard: false,
    },
  };

  bot.sendMessage(
    msg.chat.id,
    '👋 Привет! Выбери город из списка или напиши свой 🌦️',
    options
  );
});

// === Функция получения погоды ===
async function getWeather(city, chatId) {
  try {
    const cleanCity = city.replace(/[^\p{L}\s-]/gu, '').trim();

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cleanCity)}&appid=${WEATHER_API_KEY}&units=metric&lang=ru`;
    const response = await axios.get(url);
    const data = response.data;

    const weather = `
🌆 Город: ${data.name}
🌡 Температура: ${data.main.temp}°C
🤔 Ощущается как: ${data.main.feels_like}°C
💨 Ветер: ${data.wind.speed} м/с
🌤 Погода: ${data.weather[0].description}
    `;

    bot.sendMessage(chatId, weather);
    console.log(`✅ Отправлена погода для ${data.name}`);
  } catch (error) {
    console.error('⚠️ Ошибка при получении данных о погоде:');
    if (error.response) {
      console.error(`Код ответа: ${error.response.status} (${error.response.data.message})`);
    } else if (error.request) {
      console.error('Нет ответа от сервера. Проверь интернет или API.');
    } else {
      console.error('Ошибка:', error.message);
    }

    bot.sendMessage(chatId, '❌ Не удалось получить данные о погоде. Проверь название города или API-ключ.');
  }
}

// === Обработка сообщений ===
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const city = msg.text.trim();

  if (city.startsWith('/')) return;

  console.log(`📩 Запрос погоды: "${city}" от пользователя ${msg.from.username || msg.from.first_name}`);
  await getWeather(city, chatId);
});
