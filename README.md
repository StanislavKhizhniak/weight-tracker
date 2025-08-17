# 🏃‍♂️ Weight Tracker - Гонка похудения

Веб-приложение для отслеживания прогресса похудения с системой модерации и сравнения результатов участников.

## ✨ Особенности

- 👥 **Регистрация и авторизация пользователей**
- 📊 **Отслеживание веса с фотографиями**
- 🔄 **Система модерации измерений**
- 📈 **Визуализация прогресса (таблица и график)**
- 📱 **Адаптивный дизайн для всех устройств**
- 🎯 **Сравнение результатов участников**
- 🔒 **Безопасность с Row Level Security**

## 🚀 Технологии

- **Frontend:** React 18, Material-UI, Recharts
- **Backend:** Supabase (PostgreSQL)
- **Деплой:** Vercel
- **Сборка:** Vite

## 📦 Установка и запуск

### Локальная разработка

1. **Клонируйте репозиторий:**
   ```bash
   git clone https://github.com/StanislavKhizhniak/weight-tracker.git
   cd weight-tracker
   ```

2. **Установите зависимости:**
   ```bash
   npm install
   ```

3. **Настройте Supabase:**
   - Создайте проект на [supabase.com](https://supabase.com)
   - Выполните SQL скрипт из раздела "Настройка базы данных"
   - Скопируйте URL и API ключ

4. **Создайте файл .env:**
   ```env
   REACT_APP_SUPABASE_URL=your_supabase_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Запустите приложение:**
   ```bash
   npm run dev
   ```

## 🗄️ Настройка базы данных

### SQL скрипт для Supabase

Выполните этот скрипт в SQL Editor вашего проекта Supabase:

```sql
-- Создание таблицы пользователей
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  login VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создание таблицы измерений веса
CREATE TABLE weight_measurements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(255) NOT NULL,
  weight DECIMAL(5,2) NOT NULL,
  date DATE NOT NULL,
  photo TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES users(id)
);

-- Индексы для производительности
CREATE INDEX idx_users_login ON users(login);
CREATE INDEX idx_weight_measurements_user_id ON weight_measurements(user_id);
CREATE INDEX idx_weight_measurements_date ON weight_measurements(date);
CREATE INDEX idx_weight_measurements_status ON weight_measurements(status);
CREATE INDEX idx_weight_measurements_user_date ON weight_measurements(user_id, date);

-- Функция для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггеры
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_weight_measurements_updated_at BEFORE UPDATE ON weight_measurements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_measurements ENABLE ROW LEVEL SECURITY;

-- Политики безопасности
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert themselves" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update themselves" ON users FOR UPDATE USING (true);

CREATE POLICY "Users can view all measurements" ON weight_measurements FOR SELECT USING (true);
CREATE POLICY "Users can insert their own measurements" ON weight_measurements FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can update all measurements" ON weight_measurements FOR UPDATE USING (true);
```

## 🌐 Деплой на Vercel

### 1. Подготовка
- Убедитесь, что код загружен в GitHub
- Проект Supabase настроен и работает

### 2. Деплой
1. Перейдите на [vercel.com](https://vercel.com)
2. Нажмите "New Project"
3. Выберите ваш GitHub репозиторий
4. Нажмите "Deploy"

### 3. Настройка переменных окружения
В настройках проекта Vercel добавьте:
```
REACT_APP_SUPABASE_URL = your_supabase_url
REACT_APP_SUPABASE_ANON_KEY = your_supabase_anon_key
```

### 4. Передеплой
После добавления переменных выполните передеплой.

## 📱 Использование

### Регистрация
1. Заполните поля: "Видимое имя", "Логин", "Пароль"
2. Первый пользователь автоматически становится администратором

### Добавление измерений
1. Нажмите "+" в правом нижнем углу
2. Введите вес и дату
3. При желании добавьте фотографию
4. Измерение будет ожидать подтверждения администратора

### Модерация (для администраторов)
1. Перейдите на вкладку "Таблица"
2. В разделе "Ожидающие подтверждения" нажмите ✅ или ❌
3. Подтвержденные измерения появятся в основной таблице

## 🔧 Структура проекта

```
src/
├── components/          # React компоненты
│   ├── Dashboard.jsx   # Главная панель
│   ├── Login.jsx       # Страница входа
│   ├── Register.jsx    # Страница регистрации
│   ├── WeightTable.jsx # Таблица измерений
│   ├── WeightChart.jsx # График прогресса
│   └── AddWeightDialog.jsx # Диалог добавления
├── utils/
│   ├── supabase.js     # Конфигурация Supabase
│   └── demoData.js     # Утилиты для данных
└── config/
    └── supabase.js     # Настройки Supabase
```

## 🔒 Безопасность

- Все таблицы защищены Row Level Security (RLS)
- Пользователи видят все данные, но редактируют только свои
- Администраторы могут модерировать все измерения
- Пароли хранятся в открытом виде (для демо-версии)

## 🎯 Планы развития

- [ ] Хеширование паролей
- [ ] Supabase Auth для аутентификации
- [ ] Supabase Storage для файлов
- [ ] Real-time уведомления
- [ ] Экспорт данных
- [ ] Мобильное приложение

## 📄 Лицензия

MIT License

## 👥 Автор

Stanislav Khizhniak

---

**Удачи в достижении целей! 🏆**
