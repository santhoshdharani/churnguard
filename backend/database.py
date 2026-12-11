
import sqlite3
from pathlib import Path

# Database file location
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "prediction_history.db"


def get_connection():
    """Create and return a SQLite database connection."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the prediction history table if it does not exist."""

    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS prediction_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_id TEXT,
                gender TEXT,
                tenure INTEGER,
                contract TEXT,
                monthly_charges REAL,
                prediction INTEGER NOT NULL,
                churn_status TEXT NOT NULL,
                churn_probability REAL NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.commit()

        print("SQLite database initialized successfully!")

    finally:
        connection.close()


def save_prediction(
    customer_id,
    gender,
    tenure,
    contract,
    monthly_charges,
    prediction,
    churn_status,
    churn_probability
):
    """Save one customer prediction into SQLite."""

    connection = get_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO prediction_history (
                customer_id,
                gender,
                tenure,
                contract,
                monthly_charges,
                prediction,
                churn_status,
                churn_probability
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            customer_id,
            gender,
            tenure,
            contract,
            monthly_charges,
            prediction,
            churn_status,
            churn_probability
        ))

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


def get_prediction_history(limit=50, offset=0):
    """Retrieve prediction history with pagination."""

    connection = get_connection()

    try:
        total = connection.execute(
            "SELECT COUNT(*) FROM prediction_history"
        ).fetchone()[0]

        rows = connection.execute("""
            SELECT *
            FROM prediction_history
            ORDER BY id DESC
            LIMIT ? OFFSET ?
        """, (limit, offset)).fetchall()

        return {
            "total": total,
            "history": [dict(row) for row in rows]
        }

    finally:
        connection.close()
