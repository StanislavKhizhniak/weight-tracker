import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  IconButton
} from '@mui/material';
import { 
  PhotoCamera as PhotoIcon,
  Close as CloseIcon
} from '@mui/icons-material';

const AddWeightDialog = ({ open, onClose, onAdd, userName }) => {
  const [formData, setFormData] = useState({
    weight: '',
    date: new Date().toISOString().split('T')[0], // Сегодняшняя дата
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверяем тип файла
      if (!file.type.startsWith('image/')) {
        setError('Пожалуйста, выберите изображение');
        return;
      }

      // Проверяем размер файла (максимум 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Размер файла не должен превышать 5MB');
        return;
      }

      setPhoto(file);
      setError('');

      // Создаем превью
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Валидация
    if (!formData.weight || !formData.date) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    const weight = parseFloat(formData.weight);
    if (isNaN(weight) || weight <= 0 || weight > 500) {
      setError('Введите корректный вес (от 1 до 500 кг)');
      return;
    }

    if (!photo) {
      setError('Пожалуйста, прикрепите фото взвешивания');
      return;
    }

    // Проверяем, что это воскресенье
    const selectedDate = new Date(formData.date);
    const dayOfWeek = selectedDate.getDay();
    if (dayOfWeek !== 0) { // 0 = воскресенье
      setError('Взвешивание можно проводить только по воскресеньям');
      return;
    }

    // Проверяем, не добавляли ли уже вес на эту дату
    const weightData = JSON.parse(localStorage.getItem('weightData') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = users.find(u => u.name === userName);
    
    if (currentUser) {
      const existingEntry = weightData.find(
        entry => entry.userId === currentUser.id && entry.date === formData.date
      );
      
      if (existingEntry) {
        setError('Вы уже добавили вес на эту дату');
        return;
      }
    }

    // Отправляем данные
    onAdd({
      weight: weight,
      date: formData.date,
      photo: photoPreview,
    });

    // Сбрасываем форму
    setFormData({
      weight: '',
      date: new Date().toISOString().split('T')[0],
    });
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleClose = () => {
    setFormData({
      weight: '',
      date: new Date().toISOString().split('T')[0],
    });
    setPhoto(null);
    setPhotoPreview(null);
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Добавить измерение веса
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Добавьте новое измерение веса. Взвешивание проводится каждое воскресенье.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="weight"
            label="Вес (кг)"
            name="weight"
            type="number"
            step="0.1"
            value={formData.weight}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="date"
            label="Дата"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            inputProps={{
              max: new Date().toISOString().split('T')[0]
            }}
            sx={{ mb: 3 }}
          />

          {/* Загрузка фото */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Фото взвешивания *
            </Typography>
            
            {!photoPreview ? (
              <Button
                variant="outlined"
                component="label"
                startIcon={<PhotoIcon />}
                fullWidth
                sx={{ py: 2 }}
              >
                Загрузить фото
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </Button>
            ) : (
              <Box>
                <img
                  src={photoPreview}
                  alt="Превью фото"
                  style={{
                    width: '100%',
                    maxHeight: 200,
                    objectFit: 'contain',
                    borderRadius: 8,
                    marginBottom: 8
                  }}
                />
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleRemovePhoto}
                  fullWidth
                >
                  Удалить фото
                </Button>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          Отмена
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={!formData.weight || !formData.date || !photo}
        >
          Добавить
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddWeightDialog;
