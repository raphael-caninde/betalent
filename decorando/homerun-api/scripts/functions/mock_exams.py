def mock_exams(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM mock_exams")
    mock_exams = new_db_cursor.fetchall()

    if not mock_exams:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM simulado WHERE id_categoria IN (select id from categoria_simulado)"
        )
        mock_exams = old_db_cursor.fetchall()

        sql = "INSERT INTO mock_exams (id, category_id, name, position) VALUES (%s, %s, %s, %s)"

        for mock_exam in mock_exams:
            var = (
                mock_exam[0],
                mock_exam[1],
                mock_exam[2],
                mock_exam[3],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
