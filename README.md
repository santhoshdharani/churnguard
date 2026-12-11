# ChurnGuard – AI-Powered Customer Churn Prediction

ChurnGuard is a full-stack Machine Learning application that predicts whether a telecom customer is likely to leave a service. It helps businesses identify high-risk customers and make informed customer-retention decisions.

## Project Overview

The application uses a trained Logistic Regression model to predict customer churn based on customer information, service usage, contract details and billing information.

It combines Machine Learning, Python, FastAPI, React and SQLite into an interactive web application.

## Features

- **Dashboard:** Customer statistics, churn distribution and interactive visualizations.
- **Customer Management:** Browse, search and filter customer records.
- **Churn Prediction:** Predict whether a customer is likely to churn and display churn probability.
- **Risk Classification:** Classify customers into Low, Medium and High risk categories.
- **Model Comparison:** Compare Logistic Regression, Decision Tree and Random Forest.
- **Model Evaluation:** Accuracy, Precision, Recall, F1 Score, AUC and Confusion Matrix.
- **Model Explainability:** Explore features associated with higher or lower churn predictions.
- **Prediction History:** Store and review previous predictions using SQLite.
- **Docker Deployment:** Run the frontend and backend using Docker Compose.

## Technology Stack

### Machine Learning
- Python 3.11
- Pandas
- NumPy
- Scikit-learn
- Matplotlib
- Seaborn
- Joblib

### Backend
- FastAPI
- Uvicorn
- SQLite
- Pydantic

### Frontend
- React
- Vite
- JavaScript
- Axios
- Recharts
- Lucide React
- CSS

### Deployment
- Docker
- Docker Compose

## Machine Learning Workflow

1. Dataset understanding
2. Data cleaning and preprocessing
3. Exploratory Data Analysis (EDA)
4. Feature engineering and encoding
5. Train-test splitting
6. Model training and comparison
7. Model evaluation
8. Saving the trained model
9. Integrating the model with FastAPI
10. Connecting the frontend to the prediction API

## Model Performance

The models were evaluated using a test dataset containing 1,409 records.

| Metric | Logistic Regression |
|---|---:|
| Accuracy | 80.70% |
| Precision | 65.84% |
| Recall | 56.68% |
| F1 Score | 60.92% |
| ROC-AUC | 84.18% |

Three models were compared:
- Logistic Regression
- Decision Tree
- Random Forest

Logistic Regression was selected as the deployed baseline model.

## Project Structure

```text
ChurnGuard/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── prediction_history.db
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   └── services/
│   ├── Dockerfile
│   └── package.json
├── data/
│   ├── raw/
│   └── processed/
├── ml/
│   ├── models/
│   └── *.py
├── reports/
├── docs/
├── docker-compose.yml
├── .dockerignore
└── README.md
```

## Run Using Docker

### Prerequisites
- Docker Desktop
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/santhoshdharani/churnguard
cd ChurnGuard
```

### 2. Build Docker images

```bash
docker compose build
```

### 3. Start the application

```bash
docker compose up -d
```

### 4. Access the application

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:8000
- API Documentation: http://127.0.0.1:8000/docs

### 5. Stop the application

```bash
docker compose down
```

## Run Locally Without Docker

### Backend

Activate the Python virtual environment:

```bash
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r backend/requirements.txt
```

Start FastAPI:

```bash
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API information |
| GET | `/api/health` | Health check |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/customers` | Customer records |
| POST | `/api/predict` | Predict customer churn |
| GET | `/api/predictions/history` | Prediction history |
| GET | `/api/model/performance` | Model comparison |
| GET | `/api/model/evaluation` | Model evaluation |
| GET | `/api/model/explainability` | Feature explainability |

## Future Enhancements

- Experiment with additional Machine Learning algorithms.
- Improve churn recall through model tuning and threshold analysis.
- Add authentication and role-based access.
- Add automated model retraining.
- Deploy the application to a cloud platform.

## Project Objective

The main objective of ChurnGuard is to demonstrate how Machine Learning can be integrated into a practical full-stack application to help businesses identify customers who may leave their services and support customer-retention strategies.
