import { useState, useEffect } from 'react';
import { 
  Box, 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Container,
  Tabs,
  Tab,
  IconButton,
  Fab
} from '@mui/material';
import { 
  Logout as LogoutIcon,
  Add as AddIcon,
  TableChart as TableIcon,
  ShowChart as ChartIcon,
  Info as InfoIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import WeightTable from './WeightTable';
import WeightChart from './WeightChart';
import AddWeightDialog from './AddWeightDialog';
import { showUserData, clearAllData } from '../utils/demoData';
import { weightService, pendingService } from '../utils/supabase';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [weightData, setWeightData] = useState([]);
  const [pendingWeights, setPendingWeights] = useState([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    loadWeightData();
    loadPendingWeights();
  }, []);

  const loadWeightData = async () => {
    try {
      const data = await weightService.getWeightData();
      setWeightData(data);
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
    }
  };

  const loadPendingWeights = async () => {
    try {
      const pending = await pendingService.getPendingWeights();
      setPendingWeights(pending);
    } catch (error) {
      console.error('Ошибка при загрузке ожидающих измерений:', error);
    }
  };

  const handleAddWeight = async (weightData) => {
    try {
      const newPendingWeight = {
        user_id: user.id,
        user_name: user.name,
        weight: weightData.weight,
        date: weightData.date,
        photo: weightData.photo,
      };

      const createdWeight = await pendingService.addPendingWeight(newPendingWeight);
      setPendingWeights([...pendingWeights, createdWeight]);
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Ошибка при добавлении измерения:', error);
      alert('Ошибка при добавлении измерения. Попробуйте еще раз.');
    }
  };

  const handleApproveWeight = async (pendingId) => {
    try {
      const pendingWeight = pendingWeights.find(p => p.id === pendingId);
      if (!pendingWeight) return;

      // Обновляем статус на 'approved'
      await weightService.updateMeasurementStatus(pendingId, 'approved');

      // Перезагружаем данные
      await loadWeightData();
      await loadPendingWeights();
    } catch (error) {
      console.error('Ошибка при подтверждении измерения:', error);
      alert('Ошибка при подтверждении измерения. Попробуйте еще раз.');
    }
  };

  const handleRejectWeight = async (pendingId) => {
    try {
      // Обновляем статус на 'rejected'
      await weightService.updateMeasurementStatus(pendingId, 'rejected');

      // Перезагружаем данные
      await loadPendingWeights();
    } catch (error) {
      console.error('Ошибка при отклонении измерения:', error);
      alert('Ошибка при отклонении измерения. Попробуйте еще раз.');
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleShowData = () => {
    showUserData();
    alert('Данные выведены в консоль браузера (F12 → Console)');
  };

  const handleClearData = () => {
    if (window.confirm('Вы уверены, что хотите удалить ВСЕ данные? Это действие нельзя отменить!')) {
      clearAllData();
      setWeightData([]);
      setPendingWeights([]);
      alert('Все данные удалены! Перезагрузите страницу.');
    }
  };

  return (
    <Box sx={{ flexGrow: 1, width: '100%', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Гонка похудения - {user.name}
          </Typography>
          {user.isAdmin && (
            <Typography variant="body2" sx={{ mr: 2, opacity: 0.8 }}>
              Администратор
            </Typography>
          )}
          <IconButton 
            color="inherit" 
            onClick={handleShowData}
            sx={{ mr: 1 }}
            title="Показать данные в консоли"
          >
            <InfoIcon />
          </IconButton>
          {user.isAdmin && (
            <IconButton 
              color="inherit" 
              onClick={handleClearData}
              sx={{ mr: 1 }}
              title="Очистить все данные"
            >
              <DeleteIcon />
            </IconButton>
          )}
          <IconButton 
            color="inherit" 
            onClick={onLogout}
            sx={{ ml: 2 }}
          >
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth={false} sx={{ mt: 3, width: '100%', px: { xs: 2, sm: 3, md: 4 } }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange}
            aria-label="dashboard tabs"
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                fontSize: { xs: '0.875rem', sm: '1rem' },
                minHeight: { xs: 48, sm: 56 },
              }
            }}
          >
            <Tab 
              icon={<TableIcon />} 
              label="Таблица" 
              iconPosition="start"
            />
            <Tab 
              icon={<ChartIcon />} 
              label="График" 
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <WeightTable 
            weightData={weightData}
            pendingWeights={pendingWeights}
            isAdmin={user.isAdmin}
            onApprove={handleApproveWeight}
            onReject={handleRejectWeight}
          />
        )}

        {activeTab === 1 && (
          <WeightChart weightData={weightData} />
        )}

        <Fab
          color="primary"
          aria-label="add weight"
          sx={{ 
            position: 'fixed', 
            bottom: { xs: 16, sm: 24 }, 
            right: { xs: 16, sm: 24 },
            zIndex: 1000
          }}
          onClick={() => setIsAddDialogOpen(true)}
        >
          <AddIcon />
        </Fab>
      </Container>

      <AddWeightDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onAdd={handleAddWeight}
        userName={user.name}
      />
    </Box>
  );
};

export default Dashboard;
