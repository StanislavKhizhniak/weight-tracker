import { useState } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Container, 
  Paper, 
  Link,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { userService } from '../utils/supabase';

const Register = ({ onRegister }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    login: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Валидация
    if (!formData.name || !formData.login || !formData.password || !formData.confirmPassword) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (formData.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    if (formData.login.length < 3) {
      setError('Логин должен содержать минимум 3 символа');
      return;
    }

    try {
      // Проверяем, не существует ли уже пользователь с таким логином
      const existingUser = await userService.getUserByLogin(formData.login);

      if (existingUser) {
        setError('Пользователь с таким логином уже существует');
        return;
      }

      // Получаем всех пользователей для определения админа
      const users = await userService.getUsers();
      const isAdmin = users.length === 0; // Первый пользователь становится админом

      // Создаем нового пользователя
      const newUser = {
        name: formData.name,
        login: formData.login,
        password: formData.password,
        is_admin: isAdmin,
      };

      // Сохраняем пользователя в Supabase
      const createdUser = await userService.createUser(newUser);

      // Автоматически входим в систему
      onRegister({
        id: createdUser.id,
        name: createdUser.name,
        login: createdUser.login,
        isAdmin: createdUser.is_admin,
      });
    } catch (error) {
      console.error('Ошибка при регистрации:', error);
      setError('Ошибка при регистрации. Попробуйте еще раз.');
    }
  };

  return (
    <Box className="fullscreen-container">
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          py: 4,
          px: 2,
        }}
      >
        <Container maxWidth={false} sx={{ width: '100%' }}>
          <Paper
            elevation={8}
            sx={{
              p: { xs: 3, sm: 4, md: 6 },
              borderRadius: 4,
              width: '100%',
              maxWidth: { xs: '100%', sm: 500, md: 600 },
              mx: 'auto',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <PersonAddIcon sx={{ fontSize: { xs: 50, sm: 60 }, color: 'primary.main', mb: 2 }} />
              <Typography 
                variant="h4" 
                component="h1" 
                gutterBottom
                sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' } }}
              >
                Регистрация
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                Создайте аккаунт для участия в гонке
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Видимое имя"
                name="name"
                value={formData.name}
                onChange={handleChange}
                margin="normal"
                required
                sx={{ mb: 2 }}
                helperText="Имя, которое будут видеть другие участники"
              />
              <TextField
                fullWidth
                label="Логин"
                name="login"
                value={formData.login}
                onChange={handleChange}
                margin="normal"
                required
                sx={{ mb: 2 }}
                helperText="Минимум 3 символа, используется для входа"
              />
              <TextField
                fullWidth
                label="Пароль"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                margin="normal"
                required
                sx={{ mb: 2 }}
                helperText="Минимум 6 символов"
              />
              <TextField
                fullWidth
                label="Подтвердите пароль"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                margin="normal"
                required
                sx={{ mb: 3 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                sx={{
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  mb: 2,
                }}
              >
                Зарегистрироваться
              </Button>
              <Box sx={{ textAlign: 'center' }}>
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => navigate('/login')}
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Уже есть аккаунт? Войдите
                </Link>
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default Register;
