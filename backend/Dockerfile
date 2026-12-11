
# Use Python 3.11
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Copy backend dependencies
COPY backend/requirements.txt ./backend/requirements.txt

# Install Python dependencies
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy backend source code
COPY backend ./backend

# Copy the selected trained ML model
COPY ml/models/logistic_regression_model.pkl ./ml/models/logistic_regression_model.pkl

# Copy processed datasets required by the API
COPY data/processed ./data/processed

# Expose FastAPI port
EXPOSE 8000

# Start FastAPI server
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
