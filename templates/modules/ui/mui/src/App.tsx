import { Box, Container, Typography, Button, Paper } from "@mui/material";

function App() {
  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h3" gutterBottom>
            Welcome to Seele Starter
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your project is ready with Material-UI configured.
          </Typography>
          <Button variant="contained" size="large">
            Get Started
          </Button>
        </Paper>
      </Box>
    </Container>
  );
}

export default App;
