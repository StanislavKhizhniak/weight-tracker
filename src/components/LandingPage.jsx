import { Box, Typography, Button, Container, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';

const LandingPage = () => {
  const navigate = useNavigate();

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
          textAlign: 'center',
          py: 4,
          px: 2,
        }}
      >
        <Container maxWidth={false} sx={{ width: '100%' }}>
          <Paper
            elevation={8}
            sx={{
              p: { xs: 4, sm: 6, md: 8 },
              borderRadius: 4,
              background: 'linear-gradient(135deg, #955cad 0%, #8a4fa3 25%, #7b3f8a 50%, #6a2f71 75%, #5a1f58 100%)',
              color: 'white',
              maxWidth: { xs: '100%', sm: 600, md: 800 },
              width: '100%',
              mx: 'auto',
              border: '2px solid rgba(255,255,255,0.1)',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 4,
                background: 'radial-gradient(circle at 30% 20%, rgba(149, 92, 173, 0.3) 0%, transparent 50%)',
                pointerEvents: 'none',
              },
            }}
          >
            <FitnessCenterIcon 
              sx={{ 
                fontSize: { xs: 60, sm: 80 }, 
                mb: 3, 
                color: 'white',
                filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
              }} 
            />
            
            <Typography
              variant="h2"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 'bold',
                mb: 2,
                textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                fontSize: { xs: '2rem', sm: '3rem', md: '3.75rem' },
                color: 'white',
              }}
            >
              Гонка похудения
            </Typography>
            
            <Typography
              variant="h5"
              sx={{
                mb: 4,
                opacity: 0.95,
                lineHeight: 1.6,
                fontSize: { xs: '1.1rem', sm: '1.5rem' },
                textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              Присоединяйтесь к дружескому соревнованию по похудению! 
              Отслеживайте свой прогресс, делитесь результатами и мотивируйте друг друга.
            </Typography>
            
            <Box
              sx={{
                display: 'flex',
                gap: { xs: 2, sm: 3 },
                justifyContent: 'center',
                flexWrap: 'wrap',
                flexDirection: { xs: 'column', sm: 'row' },
              }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/login')}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  fontWeight: 'bold',
                  backgroundColor: 'white',
                  color: '#955cad',
                  '&:hover': {
                    backgroundColor: '#f5f5f5',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(149, 92, 173, 0.3)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Войти
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/register')}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  fontWeight: 'bold',
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(255,255,255,0.2)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Регистрация
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
