import mysql.connector

def get_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="kiran@123",
        database="svm"
    )

def fetch_sales_history(product_id=None):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    if product_id:
        cursor.execute("""
            SELECT product_id, sold_on, sold_quantity
            FROM orders_saleshistory
            WHERE product_id = %s
            ORDER BY sold_on ASC
        """, (product_id,))
    else:
        cursor.execute("""
            SELECT product_id, sold_on, sold_quantity
            FROM orders_saleshistory
            ORDER BY product_id, sold_on ASC
        """)

    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return rows

def fetch_all_product_ids():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT product_id FROM orders_saleshistory")
    ids = [row[0] for row in cursor.fetchall()]
    cursor.close()
    conn.close()
    return ids
