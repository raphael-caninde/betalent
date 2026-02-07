def mock_categories(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM mock_categories")
    mock_categories = new_db_cursor.fetchall()

    if not mock_categories:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM categoria_simulado")
        mock_categories = old_db_cursor.fetchall()

        sql = "INSERT INTO mock_categories (id, name, is_free) VALUES (%s, %s, %s)"

        for mock_category in mock_categories:
            var = (
                mock_category[0],
                mock_category[1],
                mock_category[2],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
