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
  IconButton,
  CircularProgress
} from '@mui/material';
import { 
  PhotoCamera as PhotoIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import imageCompression from 'browser-image-compression';

const AddWeightDialog = ({ open, onClose, onAdd, userName }) => {
  const [formData, setFormData] = useState({
    weight: '',
    date: new Date().toISOString().split('T')[0], // Сегодняшняя дата
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Функция для сжатия и конвертации фото в WebP
  const compressAndConvertToWebP = async (file) => {
    try {
      setIsCompressing(true);
      
      // Опции для сжатия
      const options = {
        maxSizeMB: 2, // Максимальный размер 2MB
        maxWidthOrHeight: 1920, // Максимальная ширина/высота
        useWebWorker: true,
        fileType: 'image/webp', // Конвертируем в WebP
        quality: 0.8 // Качество 80%
      };

      // Сжимаем и конвертируем фото
      const compressedFile = await imageCompression(file, options);
      
      // Проверяем размер после сжатия
      if (compressedFile.size > 2 * 1024 * 1024) {
        // Если все еще больше 2MB, сжимаем еще больше
        const moreCompressedOptions = {
          ...options,
          maxSizeMB: 2,
          quality: 0.6
        };
        const finalFile = await imageCompression(file, moreCompressedOptions);
        return finalFile;
      }
      
      return compressedFile;
    } catch (error) {
      console.error('Ошибка при сжатии фото:', error);
      throw new Error('Не удалось обработать фото');
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверяем тип файла
      if (!file.type.startsWith('image/')) {
        setError('Пожалуйста, выберите изображение');
        return;
      }

      // Проверяем размер файла (максимум 10MB для исходного файла)
      if (file.size > 10 * 1024 * 1024) {
        setError('Размер файла не должен превышать 10MB');
        return;
      }

      try {
        // Сжимаем и конвертируем фото
        const compressedFile = await compressAndConvertToWebP(file);
        
        setPhoto(compressedFile);
        setError('');

        // Создаем превью
        const reader = new FileReader();
        reader.onload = (e) => {
          setPhotoPreview(e.target.result);
        };
        reader.readAsDataURL(compressedFile);
        
        // Показываем информацию о сжатии
        const originalSize = (file.size / 1024 / 1024).toFixed(2);
        const compressedSize = (compressedFile.size / 1024 / 1024).toFixed(2);
        console.log(`Фото сжато: ${originalSize}MB → ${compressedSize}MB (WebP)`);
        
      } catch (error) {
        setError('Ошибка при обработке фото: ' + error.message);
      }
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
          Добавьте новое измерение веса. Данные будут автоматически сгруппированы по неделям.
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
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Фото автоматически сожмется до 2MB и конвертируется в WebP формат
            </Typography>
            
            {!photoPreview ? (
              <Button
                variant="outlined"
                component="label"
                startIcon={isCompressing ? <CircularProgress size={20} /> : <PhotoIcon />}
                fullWidth
                sx={{ py: 2 }}
                disabled={isCompressing}
              >
                {isCompressing ? 'Обработка фото...' : 'Загрузить фото'}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handlePhotoChange}
                  disabled={isCompressing}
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
