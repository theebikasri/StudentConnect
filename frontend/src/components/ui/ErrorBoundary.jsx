import React from "react";
import Card from "./Card";
import Button from "./Button";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught React Error Boundary Exception:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            backgroundColor: "#f8fafc",
            padding: "1.5rem",
            fontFamily: "Inter, sans-serif",
          }}
        >
          <Card
            style={{
              maxWidth: "500px",
              width: "100%",
              textAlign: "center",
              padding: "2rem",
            }}
          >
            <FiAlertTriangle
              style={{
                fontSize: "3rem",
                color: "#ef4444",
                marginBottom: "1rem",
                display: "block",
                margin: "0 auto 1rem auto",
              }}
            />
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "#0f172a",
                marginBottom: "0.5rem",
              }}
            >
              Something went wrong
            </h2>
            <p
              style={{
                color: "#64748b",
                fontSize: "0.9rem",
                marginBottom: "1.5rem",
              }}
            >
              {this.state.error?.message ||
                "An unexpected error occurred while loading this page."}
            </p>
            <div
              style={{
                display: "flex",
                gap: "0.75rem",
                justifyContent: "center",
              }}
            >
              <Button
                icon={FiRefreshCw}
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
              >
                Refresh Application
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
