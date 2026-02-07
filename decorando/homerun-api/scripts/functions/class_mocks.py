def class_mocks(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM class_mocks")
    class_mocks = new_db_cursor.fetchall()

    if not class_mocks:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM simulado_turma WHERE id_simulado IN (select id from simulado where id_categoria in (select id from categoria_simulado)) AND id_turma IN (select id from turma)"
        )
        class_mocks = old_db_cursor.fetchall()

        sql = "INSERT INTO class_mocks (id, mock_id, class_id) VALUES (%s, %s, %s)"

        for class_mock in class_mocks:
            var = (
                class_mock[0],
                class_mock[1],
                class_mock[2],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
