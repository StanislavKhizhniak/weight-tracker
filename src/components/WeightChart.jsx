import { 
  Box, 
  Paper, 
  Typography,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const WeightChart = ({ weightData }) => {
  // Группируем данные по пользователям
  const userData = {};
  weightData.forEach(entry => {
          if (!userData[entry.user_id]) {
        userData[entry.user_id] = {
          name: entry.user_name || 'Неизвестный пользователь',
          entries: []
        };
      }
      userData[entry.user_id].entries.push(entry);
  });

  // Сортируем записи по дате для каждого пользователя
  Object.values(userData).forEach(user => {
    user.entries.sort((a, b) => new Date(a.date) - new Date(b.date));
  });

  // Подготавливаем данные для графика
  const chartData = [];
  const allDates = new Set();
  
  // Собираем все уникальные даты
  weightData.forEach(entry => {
    allDates.add(entry.date);
  });

  // Сортируем даты
  const sortedDates = Array.from(allDates).sort();

  // Создаем точки данных для каждой даты
  sortedDates.forEach(date => {
    const dataPoint = {
      date: new Date(date).toLocaleDateString('ru-RU'),
      originalDate: date
    };

    // Добавляем вес для каждого пользователя на эту дату
    Object.entries(userData).forEach(([userId, user]) => {
      const entry = user.entries.find(e => e.date === date);
      if (entry) {
        dataPoint[user.name] = entry.weight;
      }
    });

    chartData.push(dataPoint);
  });

  // Генерируем цвета для линий и карточек
  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00C49F'];

  const formatTooltip = (value, name) => {
    return [`${value} кг`, name];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, border: '1px solid #ccc' }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>Дата:</strong> {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography 
              key={index} 
              variant="body2" 
              sx={{ color: entry.color }}
            >
              <strong>{entry.name}:</strong> {entry.value} кг
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  // Рассчитываем статистику
  const calculateStats = () => {
    const stats = {};
    
    Object.entries(userData).forEach(([userId, user]) => {
      if (user.entries.length > 0) {
        const firstWeight = user.entries[0].weight;
        const lastWeight = user.entries[user.entries.length - 1].weight;
        const totalChange = (lastWeight - firstWeight).toFixed(1);
        stats[user.name] = {
          totalChange,
          measurements: user.entries.length,
          firstWeight,
          lastWeight
        };
      }
    });
    
    return stats;
  };

  const stats = calculateStats();

  return (
    <Box sx={{ width: '100%' }}>
      {/* Статистика пользователей */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {Object.entries(stats).map(([userName, userStats], index) => {
          const userColor = colors[index % colors.length];
          return (
            <Grid item xs={12} sm={6} md={4} key={userName}>
              <Card 
                sx={{
                  backgroundColor: `${userColor}15`, // 15% прозрачности цвета
                  border: `2px solid ${userColor}`,
                  '&:hover': {
                    backgroundColor: `${userColor}25`, // 25% при наведении
                    transform: 'translateY(-2px)',
                    transition: 'all 0.3s ease'
                  }
                }}
              >
                <CardContent>
                  <Typography 
                    variant="h6" 
                    gutterBottom
                    sx={{ color: userColor, fontWeight: 'bold' }}
                  >
                    {userName}
                  </Typography>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      color: userStats.totalChange > 0 ? 'red' : 'green',
                      fontSize: { xs: '1.5rem', sm: '2rem' }
                    }}
                  >
                    {userStats.totalChange > 0 ? '+' : ''}{userStats.totalChange} кг
                  </Typography>

                  <Typography variant="body2">
                    Измерений: {userStats.measurements}
                  </Typography>
                  <Typography variant="body2">
                    Начальный вес: {userStats.firstWeight} кг
                  </Typography>
                  <Typography variant="body2">
                    Текущий вес: {userStats.lastWeight} кг
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* График */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, width: '100%' }}>
        <Typography 
          variant="h5" 
          gutterBottom 
          sx={{ 
            mb: 3,
            fontSize: { xs: '1.25rem', sm: '1.5rem' }
          }}
        >
          Прогресс похудения
        </Typography>
        
        <Box sx={{ 
          width: '100%', 
          height: { xs: 300, sm: 400, md: 500 },
          overflow: 'hidden'
        }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: { xs: 10, sm: 12 } }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: { xs: 10, sm: 12 } }}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip 
                content={<CustomTooltip />}
                labelStyle={{ fontSize: { xs: 10, sm: 12 } }}
              />
              <Legend 
                wrapperStyle={{ fontSize: { xs: 10, sm: 12 } }}
              />
              {Object.entries(userData).map(([userId, user], index) => (
                <Line
                  key={userId}
                  type="monotone"
                  dataKey={user.name}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    </Box>
  );
};

export default WeightChart;
