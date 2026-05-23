import os
import mysql.connector
from mysql.connector import Error


def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", 3306)),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "rootpass"),
        database=os.getenv("DB_NAME", "hospital_optimization")
    )


def fetch_all(query, params=None):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(query, params or ())
    results = cursor.fetchall()
    cursor.close()
    connection.close()
    return results


def execute_query(query, params=None):
    connection = get_db_connection()
    cursor = connection.cursor()
    cursor.execute(query, params or ())
    connection.commit()
    last_id = cursor.lastrowid
    cursor.close()
    connection.close()
    return last_id
