import { Button, Card, Space, Typography } from "antd";

const { Title, Paragraph } = Typography;

function App() {
  return (
    <div style={{ padding: 24, minHeight: "100vh", background: "#f0f2f5" }}>
      <Space
        direction="vertical"
        size="large"
        style={{ width: "100%", maxWidth: 600, margin: "0 auto" }}
      >
        <Card>
          <Title level={2}>Welcome to Seele Starter</Title>
          <Paragraph type="secondary">
            Your project is ready with Ant Design configured.
          </Paragraph>
          <Button type="primary" size="large">
            Get Started
          </Button>
        </Card>
      </Space>
    </div>
  );
}

export default App;
