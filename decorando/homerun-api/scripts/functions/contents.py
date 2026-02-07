def contents(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM contents")
    contents = new_db_cursor.fetchall()

    if not contents:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM conteudo WHERE id_modulo IN (select id from modulo)"
        )
        contents = old_db_cursor.fetchall()

        sql = "INSERT INTO contents (id, module_id, name, description, day, position, expiration_date) VALUES (%s, %s, %s, %s, %s, %s, %s)"

        for content in contents:
            var = (
                content[0],
                content[1],
                content[2],
                content[3],
                content[4],
                content[5],
                content[6],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
