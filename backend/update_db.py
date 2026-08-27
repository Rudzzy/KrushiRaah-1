import sqlite3
import os

def main():
    db_path = os.path.join(os.path.dirname(__file__), 'app.db')
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    columns = [
        "name TEXT",
        "mobile_number TEXT",
        "location TEXT",
        "profile_picture TEXT"
    ]
    
    for col in columns:
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {col}")
            print(f"Added column {col}")
        except sqlite3.OperationalError as e:
            print(f"Skipping {col}: {e}")
            
    conn.commit()
    conn.close()
    print("Database update complete.")

if __name__ == "__main__":
    main()
