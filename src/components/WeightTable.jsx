import { 
  Box, 
  Paper, 
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
  IconButton,
  Avatar,
  Divider
} from '@mui/material';
import { 
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  PhotoCamera as PhotoIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useState } from 'react';

const WeightTable = ({ weightData, pendingWeights, isAdmin, onApprove, onReject }) => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);

  // Группируем данные по пользователям
  const userData = {};
  weightData.forEach(entry => {
    if (!userData[entry.userId]) {
      userData[entry.userId] = {
        name: entry.userName,
        entries: [],
        avatar: entry.userName.charAt(0).toUpperCase()
      };
    }
    userData[entry.userId].entries.push(entry);
  });

  // Сортируем записи по дате для каждого пользователя
  Object.values(userData).forEach(user => {
    user.entries.sort((a, b) => new Date(a.date) - new Date(b.date));
  });

  // Получаем все уникальные даты для сравнения
  const allDates = [...new Set(weightData.map(entry => entry.date))].sort();

  const calculateChange = (currentWeight, previousWeight, firstWeight) => {
    const changeFromPrevious = previousWeight ? (currentWeight - previousWeight).toFixed(1) : '0.0';
    const changeFromFirst = firstWeight ? (currentWeight - firstWeight).toFixed(1) : '0.0';
    
    return {
      fromPrevious: changeFromPrevious,
      fromFirst: changeFromFirst
    };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const handlePhotoClick = (photo) => {
    setSelectedPhoto(photo);
    setPhotoDialogOpen(true);
  };

  // Получаем вес пользователя на конкретную дату
  const getUserWeightOnDate = (userId, date) => {
    const user = userData[userId];
    if (!user) return null;
    return user.entries.find(entry => entry.date === date);
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Карточки пользователей с прогрессом */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {Object.entries(userData).map(([userId, user]) => {
          const firstEntry = user.entries[0];
          const lastEntry = user.entries[user.entries.length - 1];
          const totalChange = firstEntry && lastEntry ? (lastEntry.weight - firstEntry.weight).toFixed(1) : '0.0';
          
          return (
            <Grid item xs={12} sm={6} md={4} key={userId}>
              <Card sx={{ height: '100%', position: 'relative' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: 'primary.main', 
                        mr: 2,
                        width: { xs: 40, sm: 50 },
                        height: { xs: 40, sm: 50 },
                        fontSize: { xs: '1rem', sm: '1.25rem' }
                      }}
                    >
                      {user.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        {user.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {user.entries.length} измерений
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ 
                      color: totalChange > 0 ? 'error.main' : 'success.main',
                      fontSize: { xs: '1.5rem', sm: '2rem' },
                      fontWeight: 'bold'
                    }}>
                      {totalChange > 0 ? '+' : ''}{totalChange} кг
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Общее изменение
                    </Typography>
                  </Box>
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      <strong>Начальный вес:</strong> {firstEntry?.weight || '—'} кг
                    </Typography>
                    <Typography variant="body2">
                      <strong>Текущий вес:</strong> {lastEntry?.weight || '—'} кг
                    </Typography>
                    <Typography variant="body2">
                      <strong>Средний вес:</strong> {
                        user.entries.length > 0 
                          ? (user.entries.reduce((sum, entry) => sum + entry.weight, 0) / user.entries.length).toFixed(1)
                          : '—'
                      } кг
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Таблица сравнения по неделям (вертикальная) */}
      <Paper sx={{ width: '100%', mb: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2, backgroundColor: 'primary.main', color: 'white' }}>
          <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Сравнение по неделям
          </Typography>
        </Box>
        <Box sx={{ overflow: 'auto' }}>
          <Box sx={{ 
            display: 'grid', 
            gridTemplateRows: `60px repeat(${allDates.length}, 1fr)`,
            minWidth: 'fit-content',
            borderBottom: 1,
            borderColor: 'divider'
          }}>
            {/* Заголовок с пользователями */}
            <Box sx={{ 
              display: 'grid',
              gridTemplateColumns: `120px repeat(${Object.keys(userData).length}, 1fr)`,
              borderBottom: 1,
              borderColor: 'divider'
            }}>
              {/* Пустая ячейка для выравнивания */}
              <Box sx={{ 
                p: 2, 
                backgroundColor: 'grey.100', 
                fontWeight: 'bold',
                borderRight: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Дата
                </Typography>
              </Box>
              
              {/* Заголовки пользователей */}
              {Object.entries(userData).map(([userId, user]) => (
                <Box key={userId} sx={{ 
                  p: 2, 
                  backgroundColor: 'grey.100', 
                  fontWeight: 'bold',
                  borderRight: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  minWidth: 120
                }}>
                  <Avatar sx={{ 
                    width: { xs: 24, sm: 32 }, 
                    height: { xs: 24, sm: 32 },
                    fontSize: { xs: '0.75rem', sm: '1rem' }
                  }}>
                    {user.avatar}
                  </Avatar>
                  <Typography variant="body2" sx={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    fontWeight: 'bold'
                  }}>
                    {user.name}
                  </Typography>
                </Box>
              ))}
            </Box>
            
            {/* Строки с датами */}
            {allDates.map((date) => (
              <Box key={date} sx={{ 
                display: 'grid',
                gridTemplateColumns: `120px repeat(${Object.keys(userData).length}, 1fr)`,
                borderBottom: 1,
                borderColor: 'divider'
              }}>
                {/* Дата */}
                <Box sx={{ 
                  p: 2, 
                  borderRight: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'grey.50'
                }}>
                  <Typography variant="body2" sx={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    fontWeight: 'bold'
                  }}>
                    {formatDate(date)}
                  </Typography>
                </Box>
                
                {/* Данные пользователей для этой даты */}
                {Object.entries(userData).map(([userId, user]) => {
                  const entry = getUserWeightOnDate(userId, date);
                  const previousDate = allDates[allDates.indexOf(date) - 1];
                  const previousEntry = previousDate ? getUserWeightOnDate(userId, previousDate) : null;
                  const firstEntry = user.entries[0];
                  
                  const changes = entry ? calculateChange(
                    entry.weight, 
                    previousEntry?.weight, 
                    firstEntry?.weight
                  ) : null;

                  return (
                    <Box key={userId} sx={{ 
                      p: 1, 
                      borderRight: 1,
                      borderColor: 'divider',
                      textAlign: 'center',
                      minWidth: 120,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.5,
                      justifyContent: 'center',
                      minHeight: 80
                    }}>
                      {entry ? (
                        <>
                          <Typography variant="body2" sx={{ 
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            fontWeight: 'bold'
                          }}>
                            {entry.weight} кг
                          </Typography>
                          {changes && changes.fromPrevious !== '0.0' && (
                            <Chip
                              label={`${changes.fromPrevious > 0 ? '+' : ''}${changes.fromPrevious}`}
                              size="small"
                              color={changes.fromPrevious > 0 ? 'error' : 'success'}
                              sx={{ 
                                fontSize: { xs: '0.6rem', sm: '0.7rem' },
                                height: { xs: 20, sm: 24 }
                              }}
                            />
                          )}
                          {entry.photo && (
                            <IconButton
                              size="small"
                              onClick={() => handlePhotoClick(entry.photo)}
                              sx={{ 
                                p: 0.5,
                                '& .MuiSvgIcon-root': {
                                  fontSize: { xs: '0.875rem', sm: '1rem' }
                                }
                              }}
                            >
                              <PhotoIcon />
                            </IconButton>
                          )}
                        </>
                      ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          —
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>

      {/* Секция ожидающих подтверждения */}
      {isAdmin && pendingWeights.length > 0 && (
        <Paper sx={{ width: '100%', mb: 3, overflow: 'hidden' }}>
          <Box sx={{ p: 2, backgroundColor: 'warning.light', color: 'warning.contrastText' }}>
            <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Ожидают подтверждения ({pendingWeights.length})
            </Typography>
          </Box>
          <Box sx={{ overflow: 'auto' }}>
            <Box sx={{ 
              display: 'grid', 
              gridTemplateColumns: '120px 100px 80px 80px 120px',
              minWidth: 'fit-content'
            }}>
              {/* Заголовки */}
              <Box sx={{ p: 2, backgroundColor: 'grey.100', fontWeight: 'bold', borderRight: 1, borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Пользователь
                </Typography>
              </Box>
              <Box sx={{ p: 2, backgroundColor: 'grey.100', fontWeight: 'bold', borderRight: 1, borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Дата
                </Typography>
              </Box>
              <Box sx={{ p: 2, backgroundColor: 'grey.100', fontWeight: 'bold', borderRight: 1, borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Вес
                </Typography>
              </Box>
              <Box sx={{ p: 2, backgroundColor: 'grey.100', fontWeight: 'bold', borderRight: 1, borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Фото
                </Typography>
              </Box>
              <Box sx={{ p: 2, backgroundColor: 'grey.100', fontWeight: 'bold' }}>
                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Действия
                </Typography>
              </Box>
              
              {/* Данные */}
              {pendingWeights.map((pending) => (
                <Box key={pending.id} sx={{ display: 'contents' }}>
                  <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                      {pending.userName.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {pending.userName}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider' }}>
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {formatDate(pending.date)}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider' }}>
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 'bold' }}>
                      {pending.weight} кг
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, borderRight: 1, borderColor: 'divider', textAlign: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={() => handlePhotoClick(pending.photo)}
                      sx={{ p: 0.5 }}
                    >
                      <PhotoIcon sx={{ fontSize: '1rem' }} />
                    </IconButton>
                  </Box>
                  <Box sx={{ p: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      startIcon={<ApproveIcon />}
                      onClick={() => onApprove(pending.id)}
                      sx={{ fontSize: '0.7rem', px: 1, py: 0.5 }}
                    >
                      Подтвердить
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="error"
                      startIcon={<RejectIcon />}
                      onClick={() => onReject(pending.id)}
                      sx={{ fontSize: '0.7rem', px: 1, py: 0.5 }}
                    >
                      Отклонить
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Paper>
      )}

      {/* Диалог для просмотра фото */}
      <Dialog
        open={photoDialogOpen}
        onClose={() => setPhotoDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Фотография взвешивания</DialogTitle>
        <DialogContent>
          {selectedPhoto && (
            <img
              src={selectedPhoto}
              alt="Фото взвешивания"
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: 8,
              }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPhotoDialogOpen(false)}>Закрыть</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WeightTable;
