// Демо-данные для тестирования приложения
export const initializeDemoData = () => {
  // Проверяем, была ли уже инициализация
  const wasInitialized = localStorage.getItem('wasInitialized');
  
  if (!wasInitialized) {
    // Принудительно очищаем все данные только при первом запуске
    // Это нужно для удаления старых демо-данных
    localStorage.removeItem('users');
    localStorage.removeItem('weightData');
    localStorage.removeItem('pendingWeights');
    // НЕ удаляем 'user' - сохраняем сессию пользователя

    // Инициализируем пустые данные
    localStorage.setItem('users', JSON.stringify([]));
    localStorage.setItem('weightData', JSON.stringify([]));
    localStorage.setItem('pendingWeights', JSON.stringify([]));
    localStorage.setItem('wasInitialized', 'true');

    console.log('Все данные очищены и инициализированы заново!');
    console.log('Теперь вы можете регистрировать новых пользователей.');
  }
};

// Функция для очистки всех данных
export const clearAllData = () => {
  localStorage.removeItem('users');
  localStorage.removeItem('weightData');
  localStorage.removeItem('pendingWeights');
  localStorage.removeItem('user'); // Удаляем текущую сессию
  console.log('Все данные очищены!');
};

// Функция для просмотра данных пользователей
export const showUserData = () => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const weightData = JSON.parse(localStorage.getItem('weightData') || '[]');
  const pendingWeights = JSON.parse(localStorage.getItem('pendingWeights') || '[]');
  
  console.log('=== ДАННЫЕ ПОЛЬЗОВАТЕЛЕЙ ===');
  console.log('Пользователи:', users);
  console.log('Измерения веса:', weightData);
  console.log('Ожидающие подтверждения:', pendingWeights);
  
  return { users, weightData, pendingWeights };
};
