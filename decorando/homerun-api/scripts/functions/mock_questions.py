def mock_questions(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM mock_questions")
    mock_questions = new_db_cursor.fetchall()

    if not mock_questions:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM simulado_questao WHERE id_simulado IN (select id from simulado where id_categoria in (select id from categoria_simulado))"
        )
        mock_questions = old_db_cursor.fetchall()

        sql = "INSERT INTO mock_questions (id, question_id, mock_id, position) VALUES (%s, %s, %s, %s)"

        for mock_question in mock_questions:
            sql_question = "SELECT questions.id FROM questions WHERE id = %s AND %s"

            data = (mock_question[2], 1)

            new_db_cursor.execute(sql_question, data)

            question = new_db_cursor.fetchall()

            if question:
                var = (
                    mock_question[0],
                    mock_question[2],
                    mock_question[1],
                    mock_question[3],
                )
                new_db_cursor.execute(sql, var)

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
