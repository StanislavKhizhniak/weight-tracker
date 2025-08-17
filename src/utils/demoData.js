// Демо-данные для тестирования приложения
export const initializeDemoData = () => {
  // Принудительно очищаем все данные при первом запуске
  // Это нужно для удаления старых демо-данных
  localStorage.removeItem('users');
  localStorage.removeItem('weightData');
  localStorage.removeItem('pendingWeights');
  localStorage.removeItem('user');

  // Инициализируем пустые данные
  localStorage.setItem('users', JSON.stringify([]));
  localStorage.setItem('weightData', JSON.stringify([]));
  localStorage.setItem('pendingWeights', JSON.stringify([]));

  console.log('Все данные очищены и инициализированы заново!');
  console.log('Теперь вы можете регистрировать новых пользователей.');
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
